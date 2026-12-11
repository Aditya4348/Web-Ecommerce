import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { AlertTriangle, ArrowLeft, Loader2, ShoppingBag } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useCreateOrderMutation } from '../hooks/useStoreQueries';
import { ApiError } from '../lib/axios';
import { formatRupiah } from '../utils/formatters';
import { getEffectivePrice } from '../utils/pricing';

interface CheckoutForm {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: string;
  paymentMethod: 'cod' | 'transfer';
}

type FieldErrors = Partial<Record<keyof CheckoutForm, string>>;

interface StockShortage {
  productId: string;
  name: string;
  requested: number;
  available: number;
}

const INITIAL_FORM: CheckoutForm = {
  customerName: '',
  customerPhone: '',
  customerEmail: '',
  shippingAddress: '',
  paymentMethod: 'cod',
};

const PHONE_PATTERN = /^\+?[0-9\s-]{8,20}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Validasi dasar di client (backend tetap memvalidasi ulang). */
function validate(form: CheckoutForm): FieldErrors {
  const errors: FieldErrors = {};
  if (!form.customerName.trim()) errors.customerName = 'Nama wajib diisi.';
  if (!PHONE_PATTERN.test(form.customerPhone.trim())) errors.customerPhone = 'Nomor telepon tidak valid (8–20 digit).';
  if (form.customerEmail.trim() && !EMAIL_PATTERN.test(form.customerEmail.trim())) errors.customerEmail = 'Format email tidak valid.';
  if (!form.shippingAddress.trim()) errors.shippingAddress = 'Alamat pengiriman wajib diisi.';
  return errors;
}

/** Ambil error per field dari respons 422 Laravel (`errors: { field: [pesan] }`). */
function toFieldErrors(errors: Record<string, unknown>): FieldErrors {
  const result: FieldErrors = {};
  for (const key of Object.keys(INITIAL_FORM) as (keyof CheckoutForm)[]) {
    const messages = errors[key];
    if (Array.isArray(messages) && typeof messages[0] === 'string') {
      result[key] = messages[0];
    }
  }
  return result;
}

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { items, subtotal, totalItems, clear, applyStockLimit } = useCart();
  const createOrder = useCreateOrderMutation();

  const [form, setForm] = useState<CheckoutForm>(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [shortages, setShortages] = useState<StockShortage[]>([]);
  const [generalError, setGeneralError] = useState<string | null>(null);

  const updateField = <K extends keyof CheckoutForm>(key: K, value: CheckoutForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);
    setShortages([]);

    const errors = validate(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0 || items.length === 0) return;

    createOrder.mutate(
      {
        customerName: form.customerName.trim(),
        customerPhone: form.customerPhone.trim(),
        customerEmail: form.customerEmail.trim() || undefined,
        shippingAddress: form.shippingAddress.trim(),
        paymentMethod: form.paymentMethod,
        // Harga tidak dikirim: dihitung ulang di server
        items: items.map((item) => ({ productId: item.product.id, quantity: item.quantity })),
      },
      {
        onSuccess: (order) => {
          clear();
          navigate(`/orders/${order.orderNumber}`, { replace: true });
        },
        onError: (error) => {
          if (error instanceof ApiError && error.status === 409) {
            const stock = (error.errors.stock ?? []) as StockShortage[];
            setShortages(stock);
            // Sesuaikan cart dengan stok terbaru; stok 0 → item dihapus
            stock.forEach((s) => applyStockLimit(s.productId, s.available));
            return;
          }

          if (error instanceof ApiError && error.status === 422) {
            setFieldErrors(toFieldErrors(error.errors));
            const hasItemError = Object.keys(error.errors).some((key) => key.startsWith('items'));
            setGeneralError(
              hasItemError
                ? 'Sebagian produk di keranjang sudah tidak tersedia. Hapus produk tersebut lalu coba lagi.'
                : 'Periksa kembali data yang Anda isi.',
            );
            return;
          }

          setGeneralError(error.message || 'Checkout gagal. Silakan coba lagi.');
        },
      },
    );
  };

  if (items.length === 0 && shortages.length === 0) {
    return (
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-20 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-full bg-neutral-100 flex items-center justify-center text-neutral-400">
          <ShoppingBag className="w-6 h-6" />
        </div>
        <h1 className="text-lg font-bold text-neutral-900">Keranjang masih kosong</h1>
        <p className="text-sm text-neutral-500">Tambahkan produk dari katalog sebelum checkout.</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800"
        >
          Lihat katalog
        </Link>
      </main>
    );
  }

  const isSubmitting = createOrder.isPending;

  return (
    <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 text-left">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-600 hover:text-neutral-950"
      >
        <ArrowLeft className="w-4 h-4" />
        Lanjut belanja
      </Link>

      <h1 className="mt-4 text-2xl font-bold tracking-tight text-neutral-950">Checkout</h1>

      {shortages.length > 0 && (
        <div role="alert" className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="w-4 h-4" />
            Stok tidak mencukupi. Keranjang sudah disesuaikan dengan stok terbaru:
          </div>
          <ul className="mt-2 space-y-1 text-xs">
            {shortages.map((s) => (
              <li key={s.productId}>
                <strong>{s.name || 'Produk'}</strong>: diminta {s.requested}, tersedia {s.available}
                {s.available === 0 && ' (dihapus dari keranjang)'}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs">Periksa ringkasan pesanan, lalu klik "Buat Pesanan" lagi.</p>
        </div>
      )}

      {generalError && (
        <div role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {generalError}
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        {/* Form data pembeli */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-3 bg-white rounded-2xl border border-neutral-200/80 p-6 space-y-5"
        >
          <h2 className="text-sm font-bold text-neutral-900">Data Pembeli & Pengiriman</h2>

          <Field label="Nama lengkap" error={fieldErrors.customerName} htmlFor="customerName">
            <input
              id="customerName"
              type="text"
              autoComplete="name"
              value={form.customerName}
              onChange={(e) => updateField('customerName', e.target.value)}
              className={inputClass(fieldErrors.customerName)}
            />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="Nomor telepon" error={fieldErrors.customerPhone} htmlFor="customerPhone">
              <input
                id="customerPhone"
                type="tel"
                autoComplete="tel"
                placeholder="08xxxxxxxxxx"
                value={form.customerPhone}
                onChange={(e) => updateField('customerPhone', e.target.value)}
                className={inputClass(fieldErrors.customerPhone)}
              />
            </Field>

            <Field label="Email (opsional)" error={fieldErrors.customerEmail} htmlFor="customerEmail">
              <input
                id="customerEmail"
                type="email"
                autoComplete="email"
                value={form.customerEmail}
                onChange={(e) => updateField('customerEmail', e.target.value)}
                className={inputClass(fieldErrors.customerEmail)}
              />
            </Field>
          </div>

          <Field label="Alamat pengiriman" error={fieldErrors.shippingAddress} htmlFor="shippingAddress">
            <textarea
              id="shippingAddress"
              rows={3}
              autoComplete="street-address"
              value={form.shippingAddress}
              onChange={(e) => updateField('shippingAddress', e.target.value)}
              className={inputClass(fieldErrors.shippingAddress)}
            />
          </Field>

          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold text-neutral-800">Metode pembayaran</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(
                [
                  { value: 'cod', label: 'Bayar di tempat (COD)' },
                  { value: 'transfer', label: 'Transfer bank' },
                ] as const
              ).map((option) => (
                <label
                  key={option.value}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs cursor-pointer ${
                    form.paymentMethod === option.value
                      ? 'border-neutral-950 bg-neutral-950 text-white'
                      : 'border-neutral-200 text-neutral-800 hover:border-neutral-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={option.value}
                    checked={form.paymentMethod === option.value}
                    onChange={() => updateField('paymentMethod', option.value)}
                    className="sr-only"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>

          <button
            type="submit"
            disabled={isSubmitting || items.length === 0}
            className="w-full h-12 rounded-xl bg-neutral-950 text-white text-sm font-bold hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSubmitting ? 'Memproses pesanan...' : `Buat Pesanan · ${formatRupiah(subtotal)}`}
          </button>
        </form>

        {/* Ringkasan pesanan */}
        <aside className="lg:col-span-2 bg-white rounded-2xl border border-neutral-200/80 p-6 space-y-4 lg:sticky lg:top-24">
          <h2 className="text-sm font-bold text-neutral-900">Ringkasan Pesanan ({totalItems} barang)</h2>

          {items.length === 0 ? (
            <p className="text-xs text-neutral-500">Keranjang kosong setelah disesuaikan dengan stok.</p>
          ) : (
            <ul className="divide-y divide-neutral-100">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="flex gap-3 py-3">
                  <img
                    src={product.images?.[0]?.image_url}
                    alt={product.name}
                    className="w-14 h-14 rounded-xl object-cover bg-neutral-100 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-neutral-900 line-clamp-1">{product.name}</p>
                    <p className="text-[11px] text-neutral-500">
                      {quantity} × {formatRupiah(getEffectivePrice(product))}
                    </p>
                  </div>
                  <p className="text-xs font-bold text-neutral-900">
                    {formatRupiah(getEffectivePrice(product) * quantity)}
                  </p>
                </li>
              ))}
            </ul>
          )}

          <div className="space-y-2 border-t border-neutral-200 pt-4 text-xs">
            <div className="flex justify-between text-neutral-500">
              <span>Subtotal</span>
              <span className="font-semibold text-neutral-900">{formatRupiah(subtotal)}</span>
            </div>
            <div className="flex justify-between text-neutral-500">
              <span>Ongkos kirim</span>
              <span className="font-semibold text-emerald-600">Gratis</span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-neutral-900 pt-2 border-t border-neutral-100">
              <span>Total</span>
              <span>{formatRupiah(subtotal)}</span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
};

function inputClass(error?: string) {
  return `w-full rounded-xl border px-3 py-2.5 text-sm text-neutral-900 bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 ${
    error ? 'border-red-400' : 'border-neutral-200 focus:border-neutral-900'
  }`;
}

function Field({
  label,
  error,
  htmlFor,
  children,
}: {
  label: string;
  error?: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-xs font-semibold text-neutral-800">
        {label}
      </label>
      {children}
      {error && (
        <p className="text-[11px] text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
