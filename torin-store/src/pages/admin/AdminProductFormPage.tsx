import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowLeft, Loader2, Plus, X } from 'lucide-react';
import { useAdminProductQuery, useSaveProductMutation } from '../../hooks/useAdminQueries';
import { useCategoriesQuery } from '../../hooks/useStoreQueries';
import { ApiError } from '../../lib/axios';
import type { AdminProduct, ProductPayload } from '../../types/admin';
import { CurrencyInput, ErrorState, FormField, LoadingState } from '../../components/admin/AdminUi';

interface SpecRow {
  key: string;
  spec_label: string;
  spec_value: string;
}

interface ProductFormValues {
  category_id: string;
  sku: string;
  name: string;
  summary: string;
  description: string;
  base_price: string;
  sale_price: string;
  stock: string;
  image_url: string;
  is_active: boolean;
  is_popular: boolean;
  is_new: boolean;
  specifications: SpecRow[];
}

type FormErrors = Record<string, string>;

let rowCounter = 0;
const newRow = (label = '', value = ''): SpecRow => ({ key: `spec-${++rowCounter}`, spec_label: label, spec_value: value });

function toFormValues(product?: AdminProduct): ProductFormValues {
  return {
    category_id: product?.category_id ?? product?.category?.id ?? '',
    sku: product?.sku ?? '',
    name: product?.name ?? '',
    summary: product?.summary ?? '',
    description: product?.description ?? '',
    base_price: product ? String(Math.round(product.base_price)) : '',
    sale_price: product?.sale_price != null ? String(Math.round(product.sale_price)) : '',
    stock: product ? String(product.stock) : '0',
    image_url: product?.image_url ?? '',
    is_active: product?.is_active ?? true,
    is_popular: product?.is_popular ?? false,
    is_new: product?.is_new ?? false,
    specifications: product?.specifications?.map((s) => newRow(s.spec_label, s.spec_value)) ?? [newRow()],
  };
}

/** Validasi dasar di client; aturan lengkap (mis. SKU unik) tetap di backend. */
function validate(values: ProductFormValues, isEdit: boolean): FormErrors {
  const errors: FormErrors = {};
  const basePrice = Number(values.base_price);
  const salePrice = Number(values.sale_price);
  const stock = Number(values.stock);

  if (!values.category_id) errors.category_id = 'Pilih kategori.';
  if (isEdit && !values.sku.trim()) errors.sku = 'SKU wajib diisi.';
  if (!values.name.trim()) errors.name = 'Nama wajib diisi.';
  if (values.base_price === '' || Number.isNaN(basePrice) || basePrice < 0) errors.base_price = 'Harga dasar harus angka ≥ 0.';
  if (values.sale_price !== '') {
    if (Number.isNaN(salePrice) || salePrice < 0) errors.sale_price = 'Harga diskon harus angka ≥ 0.';
    else if (!errors.base_price && salePrice >= basePrice) errors.sale_price = 'Harga diskon harus lebih kecil dari harga dasar.';
  }
  if (values.stock === '' || !Number.isInteger(stock) || stock < 0) errors.stock = 'Stok harus bilangan bulat ≥ 0.';
  if (values.image_url.trim() && !/^https?:\/\//i.test(values.image_url.trim())) errors.image_url = 'URL harus diawali http:// atau https://';

  values.specifications.forEach((row, index) => {
    const filled = row.spec_label.trim() || row.spec_value.trim();
    if (filled && !row.spec_label.trim()) errors[`specifications.${index}.spec_label`] = 'Label wajib diisi.';
    if (filled && !row.spec_value.trim()) errors[`specifications.${index}.spec_value`] = 'Nilai wajib diisi.';
  });

  return errors;
}

function toPayload(values: ProductFormValues): ProductPayload {
  return {
    category_id: values.category_id,
    sku: values.sku.trim() || null,
    name: values.name.trim(),
    summary: values.summary.trim() || null,
    description: values.description.trim() || null,
    base_price: Number(values.base_price),
    sale_price: values.sale_price === '' ? null : Number(values.sale_price),
    stock: Number(values.stock),
    image_url: values.image_url.trim() || null,
    is_active: values.is_active,
    is_popular: values.is_popular,
    is_new: values.is_new,
    // Baris kosong diabaikan; urutan mengikuti tampilan
    specifications: values.specifications
      .filter((row) => row.spec_label.trim() && row.spec_value.trim())
      .map((row, index) => ({ spec_label: row.spec_label.trim(), spec_value: row.spec_value.trim(), display_order: index + 1 })),
  };
}

/** Ubah error 422 Laravel (`errors: { field: [pesan] }`) ke pesan per field. */
function fromApiErrors(errors: Record<string, unknown>): FormErrors {
  return Object.fromEntries(
    Object.entries(errors)
      .filter(([, messages]) => Array.isArray(messages) && typeof messages[0] === 'string')
      .map(([field, messages]) => [field, (messages as string[])[0]]),
  );
}

const inputClass = (error?: string) =>
  `w-full rounded-xl border px-3 py-2.5 text-sm bg-white focus:outline-none ${error ? 'border-red-400' : 'border-neutral-200 focus:border-neutral-900'}`;

function ProductForm({ product }: { product?: AdminProduct }) {
  const navigate = useNavigate();
  const categories = useCategoriesQuery();
  const save = useSaveProductMutation(product?.id);
  const [values, setValues] = useState<ProductFormValues>(() => toFormValues(product));
  const [errors, setErrors] = useState<FormErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);

  const set = <K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const updateSpec = (index: number, field: 'spec_label' | 'spec_value', value: string) => {
    setValues((prev) => ({
      ...prev,
      specifications: prev.specifications.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    }));
    setErrors((prev) => ({ ...prev, [`specifications.${index}.${field}`]: '' }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);
    const clientErrors = validate(values, Boolean(product));
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) return;

    save.mutate(toPayload(values), {
      onSuccess: () => navigate('/admin/products'),
      onError: (error) => {
        if (error instanceof ApiError && error.status === 422) {
          setErrors(fromApiErrors(error.errors));
          setGeneralError('Periksa kembali isian yang ditandai.');
        } else {
          setGeneralError(error.message);
        }
      },
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {generalError && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {generalError}
        </p>
      )}

      <section className="bg-white rounded-2xl border border-neutral-200/80 p-6 space-y-5">
        <h2 className="text-sm font-bold text-neutral-900">Informasi Produk</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormField label="Kategori" htmlFor="category_id" error={errors.category_id}>
            <select id="category_id" value={values.category_id} onChange={(e) => set('category_id', e.target.value)} className={inputClass(errors.category_id)}>
              <option value="">Pilih kategori</option>
              {categories.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </FormField>
          <FormField
            label={product ? 'SKU' : 'SKU (opsional)'}
            htmlFor="sku"
            error={errors.sku}
            hint={product ? undefined : 'Kosongkan untuk dibuat otomatis, mis. ELE-004.'}
          >
            <input
              id="sku"
              value={values.sku}
              placeholder={product ? undefined : 'Otomatis'}
              onChange={(e) => set('sku', e.target.value.toUpperCase())}
              className={inputClass(errors.sku)}
            />
          </FormField>
        </div>
        <FormField label="Nama produk" htmlFor="name" error={errors.name}>
          <input id="name" value={values.name} onChange={(e) => set('name', e.target.value)} className={inputClass(errors.name)} />
        </FormField>
        <FormField label="Ringkasan" htmlFor="summary" error={errors.summary} hint="Deskripsi singkat untuk kartu produk.">
          <input id="summary" value={values.summary} onChange={(e) => set('summary', e.target.value)} className={inputClass(errors.summary)} />
        </FormField>
        <FormField label="Deskripsi" htmlFor="description" error={errors.description}>
          <textarea id="description" rows={4} value={values.description} onChange={(e) => set('description', e.target.value)} className={inputClass(errors.description)} />
        </FormField>
        <FormField label="URL gambar" htmlFor="image_url" error={errors.image_url}>
          <input id="image_url" type="url" placeholder="https://..." value={values.image_url} onChange={(e) => set('image_url', e.target.value)} className={inputClass(errors.image_url)} />
        </FormField>
      </section>

      <section className="bg-white rounded-2xl border border-neutral-200/80 p-6 space-y-5">
        <h2 className="text-sm font-bold text-neutral-900">Harga & Stok</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <FormField label="Harga dasar" htmlFor="base_price" error={errors.base_price}>
            <CurrencyInput id="base_price" value={values.base_price} onChange={(v) => set('base_price', v)} hasError={Boolean(errors.base_price)} placeholder="0" />
          </FormField>
          <FormField label="Harga diskon" htmlFor="sale_price" error={errors.sale_price} hint="Kosongkan jika tidak diskon.">
            <CurrencyInput id="sale_price" value={values.sale_price} onChange={(v) => set('sale_price', v)} hasError={Boolean(errors.sale_price)} placeholder="Tidak diskon" />
          </FormField>
          <FormField label="Stok" htmlFor="stock" error={errors.stock}>
            <input id="stock" type="number" min={0} step={1} value={values.stock} onChange={(e) => set('stock', e.target.value)} className={inputClass(errors.stock)} />
          </FormField>
        </div>
        <div className="flex flex-wrap gap-5">
          {(
            [
              ['is_active', 'Aktif (tampil di toko)'],
              ['is_popular', 'Populer'],
              ['is_new', 'Produk baru'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="inline-flex items-center gap-2 text-xs font-medium text-neutral-800 cursor-pointer">
              <input type="checkbox" checked={values[key]} onChange={(e) => set(key, e.target.checked)} className="w-4 h-4 accent-neutral-950" />
              {label}
            </label>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-neutral-200/80 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-neutral-900">Spesifikasi</h2>
            <p className="text-[11px] text-neutral-400">Baris kosong diabaikan. Urutan sesuai tampilan.</p>
          </div>
          <button
            type="button"
            onClick={() => setValues((prev) => ({ ...prev, specifications: [...prev.specifications, newRow()] }))}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-neutral-200 text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah baris
          </button>
        </div>
        {errors.specifications && <p role="alert" className="text-[11px] text-red-600">{errors.specifications}</p>}
        {values.specifications.length === 0 && <p className="text-xs text-neutral-400">Belum ada spesifikasi.</p>}
        <div className="space-y-3">
          {values.specifications.map((row, index) => {
            const labelError = errors[`specifications.${index}.spec_label`];
            const valueError = errors[`specifications.${index}.spec_value`];
            return (
              <div key={row.key} className="grid grid-cols-[1fr_1.5fr_auto] gap-2 items-start">
                <div>
                  <input
                    aria-label={`Label spesifikasi ${index + 1}`}
                    placeholder="Label (mis. Material)"
                    value={row.spec_label}
                    onChange={(e) => updateSpec(index, 'spec_label', e.target.value)}
                    className={inputClass(labelError)}
                  />
                  {labelError && <p role="alert" className="mt-1 text-[11px] text-red-600">{labelError}</p>}
                </div>
                <div>
                  <input
                    aria-label={`Nilai spesifikasi ${index + 1}`}
                    placeholder="Nilai (mis. 100% Katun)"
                    value={row.spec_value}
                    onChange={(e) => updateSpec(index, 'spec_value', e.target.value)}
                    className={inputClass(valueError)}
                  />
                  {valueError && <p role="alert" className="mt-1 text-[11px] text-red-600">{valueError}</p>}
                </div>
                <button
                  type="button"
                  aria-label={`Hapus spesifikasi ${index + 1}`}
                  onClick={() =>
                    setValues((prev) => ({ ...prev, specifications: prev.specifications.filter((_, i) => i !== index) }))
                  }
                  className="p-2.5 rounded-xl text-neutral-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <div className="flex justify-end gap-2">
        <Link to="/admin/products" className="px-5 py-2.5 rounded-xl border border-neutral-200 bg-white text-xs font-semibold">
          Batal
        </Link>
        <button
          type="submit"
          disabled={save.isPending}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 disabled:opacity-50 cursor-pointer"
        >
          {save.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          {product ? 'Simpan Perubahan' : 'Simpan Produk'}
        </button>
      </div>
    </form>
  );
}

/** `/admin/products/new` dan `/admin/products/:id/edit`. */
export const AdminProductFormPage: React.FC = () => {
  const { id = '' } = useParams();
  const isEdit = Boolean(id);
  const product = useAdminProductQuery(id);

  return (
    <div className="max-w-3xl space-y-6 text-left">
      <Link to="/admin/products" className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-600 hover:text-neutral-950">
        <ArrowLeft className="w-4 h-4" /> Daftar produk
      </Link>
      <h1 className="text-xl font-bold tracking-tight text-neutral-950">{isEdit ? 'Edit Produk' : 'Tambah Produk'}</h1>

      {!isEdit ? (
        <ProductForm />
      ) : product.isPending ? (
        <LoadingState />
      ) : product.isError ? (
        <ErrorState message={`Gagal memuat produk: ${product.error.message}`} />
      ) : (
        // key: form diinisialisasi ulang bila produk berganti
        <ProductForm key={product.data.id} product={product.data} />
      )}
    </div>
  );
};
