import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ChevronRight, PackageSearch } from 'lucide-react';
import { getOrderHistory } from '../lib/orderHistory';
import { formatRupiah } from '../utils/formatters';

const ORDER_NUMBER_PATTERN = /^ORD-\d{8}-[A-Z0-9]{8}$/;

/** Lacak pesanan dengan nomor order + daftar pesanan dari perangkat ini. */
export const TrackOrderPage: React.FC = () => {
  const navigate = useNavigate();
  const [orderNumber, setOrderNumber] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [history] = useState(getOrderHistory);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = orderNumber.trim().toUpperCase();
    if (!ORDER_NUMBER_PATTERN.test(value)) {
      setError('Format nomor pesanan: ORD-YYYYMMDD-XXXXXXXX');
      return;
    }
    navigate(`/orders/${value}`);
  };

  return (
    <div className="max-w-2xl space-y-6 text-left">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Lacak Pesanan</h1>
        <p className="text-sm text-muted">Masukkan nomor pesanan untuk melihat ringkasan dan statusnya.</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3">
        <label htmlFor="order-number" className="block text-xs font-semibold text-ink">Nomor pesanan</label>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            id="order-number"
            value={orderNumber}
            onChange={(e) => {
              setOrderNumber(e.target.value);
              setError(null);
            }}
            placeholder="ORD-20261211-K7Q2M9XA"
            className={`w-full sm:flex-1 h-12 rounded-xl border bg-surface px-4 text-sm font-mono uppercase placeholder:normal-case placeholder:text-muted/70 focus:outline-none focus:ring-4 focus:ring-primary/10 ${
              error ? 'border-red-400' : 'border-line focus:border-primary'
            }`}
          />
          <button type="submit" className="h-12 px-6 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-hover cursor-pointer">
            Lacak
          </button>
        </div>
        {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
      </form>

      <section className="space-y-3">
        <h2 className="text-sm font-bold text-ink">Pesanan dari perangkat ini</h2>
        {history.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface py-10 text-center space-y-2">
            <PackageSearch className="w-8 h-8 mx-auto text-muted" />
            <p className="text-xs text-muted">Belum ada pesanan yang dibuat dari perangkat ini.</p>
          </div>
        ) : (
          <ul className="rounded-2xl border border-line bg-surface divide-y divide-line overflow-hidden">
            {history.map((entry) => (
              <li key={entry.orderNumber}>
                <Link to={`/orders/${entry.orderNumber}`} className="flex items-center gap-3 px-4 sm:px-5 py-4 hover:bg-canvas">
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="font-mono text-[13px] sm:text-sm font-semibold text-ink truncate">{entry.orderNumber}</p>
                      <span className="shrink-0 text-sm font-bold text-ink">{formatRupiah(entry.total)}</span>
                    </div>
                    <p className="text-xs text-muted">
                      {new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(entry.createdAt))}
                      <span className="whitespace-nowrap"> · {entry.itemCount} barang</span>
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 shrink-0 text-muted" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
