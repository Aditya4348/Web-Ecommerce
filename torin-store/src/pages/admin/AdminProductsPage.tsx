import React, { useState } from 'react';
import { Link } from 'react-router';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useAdminProductsQuery, useDeleteProductMutation } from '../../hooks/useAdminQueries';
import { useCategoriesQuery } from '../../hooks/useStoreQueries';
import type { AdminProduct, AdminProductQuery } from '../../types/admin';
import { formatRupiah } from '../../utils/formatters';
import { getEffectivePrice } from '../../utils/pricing';
import { ActiveBadge, ConfirmDialog, ErrorState, LoadingState, Pagination } from '../../components/admin/AdminUi';

export const AdminProductsPage: React.FC = () => {
  const [searchInput, setSearchInput] = useState('');
  const [query, setQuery] = useState<AdminProductQuery>({ page: 1, limit: 10 });
  const [toDelete, setToDelete] = useState<AdminProduct | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const products = useAdminProductsQuery(query);
  const categories = useCategoriesQuery();
  const deleteProduct = useDeleteProductMutation();

  const updateQuery = (patch: Partial<AdminProductQuery>) => setQuery((prev) => ({ ...prev, page: 1, ...patch }));

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateQuery({ search: searchInput.trim() || undefined });
  };

  const confirmDelete = () => {
    if (!toDelete) return;
    deleteProduct.mutate(toDelete.id, {
      onSuccess: () => {
        setNotice(`Produk "${toDelete.name}" dihapus.`);
        setToDelete(null);
      },
      onError: (error) => {
        setNotice(`Gagal menghapus: ${error.message}`);
        setToDelete(null);
      },
    });
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-950">Produk</h1>
          <p className="text-xs text-neutral-500">Kelola katalog, harga, stok, dan spesifikasi.</p>
        </div>
        <Link
          to="/admin/products/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800"
        >
          <Plus className="w-4 h-4" /> Tambah Produk
        </Link>
      </div>

      {notice && (
        <p role="status" className="rounded-xl border border-neutral-200 bg-white px-4 py-3 text-xs text-neutral-700">
          {notice}
        </p>
      )}

      <div className="flex flex-col md:flex-row gap-3">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="search"
              aria-label="Cari produk"
              placeholder="Cari nama atau SKU..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full rounded-xl border border-neutral-200 bg-white pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:border-neutral-900"
            />
          </div>
          <button type="submit" className="px-4 rounded-xl border border-neutral-200 bg-white text-xs font-semibold cursor-pointer">
            Cari
          </button>
        </form>
        <select
          aria-label="Filter kategori"
          value={query.category_id ?? ''}
          onChange={(e) => updateQuery({ category_id: e.target.value || undefined })}
          className="rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm"
        >
          <option value="">Semua kategori</option>
          {categories.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter status"
          value={query.status ?? ''}
          onChange={(e) => updateQuery({ status: (e.target.value || undefined) as AdminProductQuery['status'] })}
          className="rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm"
        >
          <option value="">Semua status</option>
          <option value="active">Aktif</option>
          <option value="inactive">Nonaktif</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200/80 p-4">
        {products.isPending ? (
          <LoadingState />
        ) : products.isError ? (
          <ErrorState message={`Gagal memuat produk: ${products.error.message}`} />
        ) : products.data.data.length === 0 ? (
          <p className="py-12 text-center text-sm text-neutral-500">Tidak ada produk yang cocok.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-xs">
              <thead>
                <tr className="border-b border-neutral-200 text-left text-neutral-500">
                  <th className="py-2 pr-3 font-medium">Produk</th>
                  <th className="py-2 pr-3 font-medium">Kategori</th>
                  <th className="py-2 pr-3 font-medium text-right">Harga</th>
                  <th className="py-2 pr-3 font-medium text-right">Stok</th>
                  <th className="py-2 pr-3 font-medium">Status</th>
                  <th className="py-2 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {products.data.data.map((product) => (
                  <tr key={product.id}>
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.images[0]?.image_url ?? product.image_url ?? undefined}
                          alt=""
                          className="w-10 h-10 rounded-lg object-cover bg-neutral-100 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-neutral-900 line-clamp-1">{product.name}</p>
                          <p className="font-mono text-[11px] text-neutral-400">{product.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-neutral-600">{product.category?.name}</td>
                    <td className="py-3 pr-3 text-right">
                      <span className="font-semibold">{formatRupiah(getEffectivePrice(product))}</span>
                      {product.sale_price !== null && (
                        <span className="block text-[11px] text-neutral-400 line-through">{formatRupiah(product.base_price)}</span>
                      )}
                    </td>
                    <td className={`py-3 pr-3 text-right font-semibold ${product.stock === 0 ? 'text-red-600' : ''}`}>
                      {product.stock}
                    </td>
                    <td className="py-3 pr-3">
                      <ActiveBadge active={product.is_active} />
                    </td>
                    <td className="py-3 text-right whitespace-nowrap">
                      <Link
                        to={`/admin/products/${product.id}/edit`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-neutral-700 hover:bg-neutral-100"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => setToDelete(product)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination meta={products.data?.meta} onPageChange={(page) => setQuery((prev) => ({ ...prev, page }))} />
      </div>

      <ConfirmDialog
        open={toDelete !== null}
        title="Hapus produk?"
        message={
          <>
            Produk <strong>{toDelete?.name}</strong> akan disembunyikan dari katalog. Riwayat order yang memuat produk ini tetap utuh.
          </>
        }
        confirmLabel="Hapus"
        isLoading={deleteProduct.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
};
