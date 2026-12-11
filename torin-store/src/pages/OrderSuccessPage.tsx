import React from 'react';
import { Link, useParams } from 'react-router';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { useOrderQuery } from '../hooks/useStoreQueries';
import { ApiError } from '../lib/axios';
import { formatRupiah } from '../utils/formatters';
import confettiBg from '../assets/confetti-bg.webp';

const PAYMENT_LABELS: Record<string, string> = {
  cod: 'Bayar di tempat (COD)',
  transfer: 'Transfer bank',
};

const STATUS_LABELS: Record<string, string> = {
  pending: 'Menunggu diproses',
  paid: 'Sudah dibayar',
  cancelled: 'Dibatalkan',
};

/** Ringkasan order; data diambil ulang dari API sehingga tetap tampil saat di-refresh. */
export const OrderSuccessPage: React.FC = () => {
  const { orderNumber = '' } = useParams();
  const { data: order, isPending, isError, error } = useOrderQuery(orderNumber);

  if (isPending) {
    return (
      <main className="flex-1 flex items-center justify-center py-24 text-sm text-muted gap-2">
        <Loader2 className="w-4 h-4 animate-spin" />
        Memuat ringkasan pesanan...
      </main>
    );
  }

  if (isError || !order) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <main className="w-full max-w-3xl mx-auto py-16 text-center space-y-3">
        <h1 className="text-lg font-bold text-ink">
          {notFound ? 'Pesanan tidak ditemukan' : 'Gagal memuat pesanan'}
        </h1>
        <p className="text-sm text-muted">
          {notFound ? `Nomor pesanan ${orderNumber} tidak terdaftar.` : error?.message}
        </p>
        <Link to="/" className="inline-block text-sm font-semibold text-ink underline">
          Kembali ke katalog
        </Link>
      </main>
    );
  }

  return (
    <main className="w-full max-w-3xl mx-auto text-left">
      <div
        className="text-center space-y-3 rounded-2xl border border-line bg-cover bg-center px-6 py-10"
        style={{ backgroundImage: `url(${confettiBg})` }}
      >
        <CheckCircle2 className="w-14 h-14 mx-auto text-emerald-600" />
        <h1 className="text-2xl font-bold tracking-tight text-ink">Order berhasil!</h1>
        <p className="text-sm text-muted">
          Terima kasih, {order.customerName}. Pesanan Anda sudah kami terima.
        </p>
      </div>

      <section className="mt-6 bg-surface rounded-2xl border border-line p-4 sm:p-6 space-y-5">
        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <dt className="text-muted">Nomor pesanan</dt>
            <dd className="mt-1 font-mono font-bold text-ink">{order.orderNumber}</dd>
          </div>
          <div>
            <dt className="text-muted">Status</dt>
            <dd className="mt-1 font-semibold text-ink">{STATUS_LABELS[order.status] ?? order.status}</dd>
          </div>
          <div>
            <dt className="text-muted">Pembayaran</dt>
            <dd className="mt-1 font-semibold text-ink">
              {PAYMENT_LABELS[order.paymentMethod ?? ''] ?? order.paymentMethod ?? '-'}
            </dd>
          </div>
        </dl>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-line text-muted">
                <th className="py-2 text-left font-medium">Produk</th>
                <th className="py-2 text-center font-medium">Qty</th>
                <th className="py-2 text-right font-medium">Harga</th>
                <th className="py-2 text-right font-medium">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {order.items.map((item) => (
                <tr key={item.productId}>
                  <td className="py-3 font-semibold text-ink">{item.productName}</td>
                  <td className="py-3 text-center">{item.quantity}</td>
                  <td className="py-3 text-right">{formatRupiah(item.unitPrice)}</td>
                  <td className="py-3 text-right font-semibold">{formatRupiah(item.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-2 border-t border-line pt-4 text-xs">
          <div className="flex justify-between text-muted">
            <span>Subtotal</span>
            <span className="font-semibold text-ink">{formatRupiah(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-muted">
            <span>Ongkos kirim</span>
            <span className="font-semibold text-emerald-600">Gratis</span>
          </div>
          <div className="flex justify-between text-sm font-extrabold text-ink pt-2 border-t border-line">
            <span>Total</span>
            <span>{formatRupiah(order.total)}</span>
          </div>
        </div>
      </section>

      <p className="mt-4 text-center text-[11px] text-muted">
        Simpan nomor pesanan di atas. Halaman ini bisa dibuka kembali lewat alamat yang sama.
      </p>

      <div className="mt-6 text-center">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-white text-xs font-semibold hover:bg-primary-hover"
        >
          Belanja lagi
        </Link>
      </div>
    </main>
  );
};
