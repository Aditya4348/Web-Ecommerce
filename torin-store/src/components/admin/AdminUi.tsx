import React from 'react';
import { ChevronLeft, ChevronRight, Loader2, MessageCircle } from 'lucide-react';
import type { AdminOrderStatus } from '../../types/admin';

interface PaginationMeta {
  page: number;
  totalPages: number;
  total: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export function Pagination({ meta, onPageChange }: { meta?: PaginationMeta; onPageChange: (page: number) => void }) {
  if (!meta) return null;
  return (
    <div className="flex items-center justify-between text-xs text-neutral-500 pt-4">
      <span>
        Total {meta.total} data · Halaman {meta.page} dari {Math.max(meta.totalPages, 1)}
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onPageChange(meta.page - 1)}
          disabled={!meta.hasPrevPage}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-neutral-200 bg-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-3.5 h-3.5" /> Sebelumnya
        </button>
        <button
          type="button"
          onClick={() => onPageChange(meta.page + 1)}
          disabled={!meta.hasNextPage}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-neutral-200 bg-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          Berikutnya <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

const ORDER_STATUS_STYLE: Record<AdminOrderStatus, { label: string; className: string }> = {
  pending: { label: 'Pending', className: 'bg-amber-50 text-amber-700 border-amber-200' },
  paid: { label: 'Paid', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  cancelled: { label: 'Cancelled', className: 'bg-neutral-100 text-neutral-500 border-neutral-200' },
};

export function OrderStatusBadge({ status }: { status: AdminOrderStatus }) {
  const style = ORDER_STATUS_STYLE[status];
  return (
    <span className={`inline-flex px-2 py-0.5 rounded-full border text-[11px] font-semibold ${style.className}`}>
      {style.label}
    </span>
  );
}

export function ActiveBadge({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex px-2 py-0.5 rounded-full border text-[11px] font-semibold ${
        active ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-neutral-100 text-neutral-500 border-neutral-200'
      }`}
    >
      {active ? 'Aktif' : 'Nonaktif'}
    </span>
  );
}

export function LoadingState({ text = 'Memuat data...' }: { text?: string }) {
  return (
    <p className="flex items-center justify-center gap-2 py-12 text-sm text-neutral-500">
      <Loader2 className="w-4 h-4 animate-spin" /> {text}
    </p>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <p role="alert" className="py-12 text-center text-sm text-red-600">
      {message}
    </p>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  isLoading,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: React.ReactNode;
  confirmLabel: string;
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-neutral-950/40" onClick={onCancel} />
      <div role="dialog" aria-modal="true" aria-labelledby="confirm-title" className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl space-y-4">
        <h2 id="confirm-title" className="text-base font-bold text-neutral-950">
          {title}
        </h2>
        <div className="text-sm text-neutral-600">{message}</div>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="px-4 py-2 rounded-xl border border-neutral-200 text-xs font-semibold cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50 cursor-pointer"
          >
            {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function FormField({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-xs font-semibold text-neutral-800">
        {label}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-[11px] text-red-600">
          {error}
        </p>
      ) : (
        hint && <p className="text-[11px] text-neutral-400">{hint}</p>
      )}
    </div>
  );
}

/**
 * Input nominal Rupiah: tampil "999.999" dengan prefix "Rp", nilai yang disimpan hanya digit ("999999").
 */
export function CurrencyInput({
  id,
  value,
  onChange,
  hasError,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (digits: string) => void;
  hasError?: boolean;
  placeholder?: string;
}) {
  const display = value === '' ? '' : new Intl.NumberFormat('id-ID').format(Number(value));
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-neutral-400">Rp</span>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder}
        value={display}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, '').replace(/^0+(?=\d)/, ''))}
        className={`w-full rounded-xl border pl-10 pr-3 py-2.5 text-sm bg-white focus:outline-none ${
          hasError ? 'border-red-400' : 'border-neutral-200 focus:border-neutral-900'
        }`}
      />
    </div>
  );
}

/** Tombol follow up via WhatsApp (wa.me). Tidak dirender jika nomor tidak valid. */
export function WhatsAppButton({ href, label = 'WhatsApp', compact }: { href: string | null; label?: string; compact?: boolean }) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title="Follow up via WhatsApp"
      className={`inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] text-white font-semibold hover:bg-[#1ebe5b] ${
        compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-4 py-2.5 text-xs'
      }`}
    >
      <MessageCircle className="w-3.5 h-3.5" />
      {label}
    </a>
  );
}
