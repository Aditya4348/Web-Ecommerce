import React, { useState } from 'react';
import { Link } from 'react-router';
import { Search } from 'lucide-react';
import { useAdminOrdersQuery } from '../../hooks/useAdminQueries';
import type { AdminOrderQuery } from '../../types/admin';
import { formatRupiah } from '../../utils/formatters';
import { ErrorState, LoadingState, OrderStatusBadge, Pagination, WhatsAppButton } from '../../components/admin/AdminUi';
import { buildWhatsAppLink, followUpMessage } from '../../utils/whatsapp';

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));

export const AdminOrdersPage: React.FC = () => {
  const [searchInput, setSearchInput] = useState('');
  const [query, setQuery] = useState<AdminOrderQuery>({ page: 1, limit: 10 });
  const orders = useAdminOrdersQuery(query);

  const updateQuery = (patch: Partial<AdminOrderQuery>) => setQuery((prev) => ({ ...prev, page: 1, ...patch }));

  return (
    <div className="space-y-6 text-left">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-neutral-950">Order</h1>
        <p className="text-xs text-neutral-500">Daftar pesanan dari pembeli.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateQuery({ search: searchInput.trim() || undefined });
          }}
          className="flex-1 flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="search"
              aria-label="Cari order"
              placeholder="Cari nomor order atau nama pembeli..."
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
          aria-label="Filter status order"
          value={query.status ?? ''}
          onChange={(e) => updateQuery({ status: (e.target.value || undefined) as AdminOrderQuery['status'] })}
          className="rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm"
        >
          <option value="">Semua status</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200/80 p-4">
        {orders.isPending ? (
          <LoadingState />
        ) : orders.isError ? (
          <ErrorState message={`Gagal memuat order: ${orders.error.message}`} />
        ) : orders.data.data.length === 0 ? (
          <p className="py-12 text-center text-sm text-neutral-500">Belum ada order yang cocok.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-xs">
              <thead>
                <tr className="border-b border-neutral-200 text-left text-neutral-500">
                  <th className="py-2 pr-3 font-medium">Nomor Order</th>
                  <th className="py-2 pr-3 font-medium">Pembeli</th>
                  <th className="py-2 pr-3 font-medium">Tanggal</th>
                  <th className="py-2 pr-3 font-medium text-right">Item</th>
                  <th className="py-2 pr-3 font-medium text-right">Total</th>
                  <th className="py-2 pr-3 font-medium">Status</th>
                  <th className="py-2 font-medium text-right">Follow up</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {orders.data.data.map((order) => (
                  <tr key={order.id} className="hover:bg-neutral-50">
                    <td className="py-3 pr-3">
                      <Link to={`/admin/orders/${order.id}`} className="font-mono font-semibold text-neutral-950 underline-offset-2 hover:underline">
                        {order.order_number}
                      </Link>
                    </td>
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-neutral-900">{order.customer_name}</p>
                      <p className="text-[11px] text-neutral-400">{order.customer_phone}</p>
                    </td>
                    <td className="py-3 pr-3 text-neutral-600">{formatDate(order.created_at)}</td>
                    <td className="py-3 pr-3 text-right">{order.items_count ?? '-'}</td>
                    <td className="py-3 pr-3 text-right font-semibold">{formatRupiah(order.total)}</td>
                    <td className="py-3 pr-3">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="py-3 text-right">
                      <WhatsAppButton compact href={buildWhatsAppLink(order.customer_phone, followUpMessage(order))} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination meta={orders.data?.meta} onPageChange={(page) => setQuery((prev) => ({ ...prev, page }))} />
      </div>
    </div>
  );
};
