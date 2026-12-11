import React, { useState } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useAdminOrderQuery, useUpdateOrderStatusMutation } from '../../hooks/useAdminQueries';
import type { AdminOrderStatus } from '../../types/admin';
import { formatRupiah } from '../../utils/formatters';
import { ConfirmDialog, ErrorState, LoadingState, OrderStatusBadge, WhatsAppButton } from '../../components/admin/AdminUi';
import { buildWhatsAppLink, followUpMessage } from '../../utils/whatsapp';

const STATUS_OPTIONS: { value: AdminOrderStatus; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'paid', label: 'Paid' },
  { value: 'cancelled', label: 'Cancelled' },
];

export const AdminOrderDetailPage: React.FC = () => {
  const { id = '' } = useParams();
  const order = useAdminOrderQuery(id);
  const updateStatus = useUpdateOrderStatusMutation(id);
  const [nextStatus, setNextStatus] = useState<AdminOrderStatus | ''>('');
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  if (order.isPending) return <LoadingState />;
  if (order.isError) return <ErrorState message={`Gagal memuat order: ${order.error.message}`} />;

  const data = order.data;
  const isCancelled = data.status === 'cancelled';
  const selected = nextStatus || data.status;

  const submitStatus = () => {
    setMessage(null);
    updateStatus.mutate(selected, {
      onSuccess: (updated) => {
        setMessage({ type: 'ok', text: `Status diubah menjadi ${updated.status}.` });
        setNextStatus('');
        setConfirmCancel(false);
      },
      onError: (error) => {
        setMessage({ type: 'error', text: error.message });
        setConfirmCancel(false);
      },
    });
  };

  return (
    <div className="max-w-4xl space-y-6 text-left">
      <Link to="/admin/orders" className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-600 hover:text-neutral-950">
        <ArrowLeft className="w-4 h-4" /> Daftar order
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-950 font-mono">{data.order_number}</h1>
          <p className="text-xs text-neutral-500">
            {new Intl.DateTimeFormat('id-ID', { dateStyle: 'full', timeStyle: 'short' }).format(new Date(data.created_at))}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <OrderStatusBadge status={data.status} />
          <WhatsAppButton href={buildWhatsAppLink(data.customer_phone, followUpMessage(data))} label="Follow up via WhatsApp" />
        </div>
      </div>

      {message && (
        <p
          role={message.type === 'error' ? 'alert' : 'status'}
          className={`rounded-xl border px-4 py-3 text-xs ${
            message.type === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'
          }`}
        >
          {message.text}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-white rounded-2xl border border-neutral-200/80 p-6 space-y-3 text-xs">
          <h2 className="text-sm font-bold text-neutral-900">Pembeli</h2>
          <dl className="space-y-2">
            <div><dt className="text-neutral-500">Nama</dt><dd className="font-semibold">{data.customer_name}</dd></div>
            <div><dt className="text-neutral-500">Telepon</dt><dd className="font-semibold">{data.customer_phone}</dd></div>
            <div><dt className="text-neutral-500">Email</dt><dd className="font-semibold">{data.customer_email || '-'}</dd></div>
            <div><dt className="text-neutral-500">Alamat</dt><dd className="font-semibold whitespace-pre-line">{data.shipping_address}</dd></div>
            <div><dt className="text-neutral-500">Pembayaran</dt><dd className="font-semibold uppercase">{data.payment_method || '-'}</dd></div>
          </dl>
        </section>

        <section className="bg-white rounded-2xl border border-neutral-200/80 p-6 space-y-3">
          <h2 className="text-sm font-bold text-neutral-900">Ubah Status</h2>
          {isCancelled ? (
            <p className="text-xs text-neutral-500">Order sudah dibatalkan dan tidak bisa diubah lagi.</p>
          ) : (
            <>
              <select
                aria-label="Status order"
                value={selected}
                onChange={(e) => setNextStatus(e.target.value as AdminOrderStatus)}
                className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm"
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-neutral-400">Membatalkan order akan mengembalikan stok setiap item.</p>
              <button
                type="button"
                disabled={selected === data.status || updateStatus.isPending}
                onClick={() => (selected === 'cancelled' ? setConfirmCancel(true) : submitStatus())}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                {updateStatus.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Simpan status
              </button>
            </>
          )}
        </section>
      </div>

      <section className="bg-white rounded-2xl border border-neutral-200/80 p-6">
        <h2 className="text-sm font-bold text-neutral-900 mb-3">Item</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-xs">
            <thead>
              <tr className="border-b border-neutral-200 text-left text-neutral-500">
                <th className="py-2 font-medium">Produk</th>
                <th className="py-2 font-medium text-center">Qty</th>
                <th className="py-2 font-medium text-right">Harga</th>
                <th className="py-2 font-medium text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {data.items?.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 font-semibold">{item.product_name}</td>
                  <td className="py-3 text-center">{item.quantity}</td>
                  <td className="py-3 text-right">{formatRupiah(item.unit_price)}</td>
                  <td className="py-3 text-right font-semibold">{formatRupiah(item.line_total)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-neutral-200">
                <td colSpan={3} className="pt-3 text-right font-bold">Total</td>
                <td className="pt-3 text-right font-extrabold">{formatRupiah(data.total)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <ConfirmDialog
        open={confirmCancel}
        title="Batalkan order?"
        message="Stok setiap item akan dikembalikan. Order yang dibatalkan tidak bisa diaktifkan lagi."
        confirmLabel="Batalkan order"
        isLoading={updateStatus.isPending}
        onConfirm={submitStatus}
        onCancel={() => setConfirmCancel(false)}
      />
    </div>
  );
};
