import { formatRupiah } from './formatters';

/** Ubah nomor lokal ke format internasional untuk wa.me: 0812… / +62812… / 62812… → 62812… */
export function toWhatsAppNumber(phone: string): string | null {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 8) return null;
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

/** Link wa.me dengan pesan yang sudah terisi. Null jika nomor tidak valid. */
export function buildWhatsAppLink(phone: string, message: string): string | null {
  const number = toWhatsAppNumber(phone);
  return number ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : null;
}

/** Pesan follow up awal untuk pembeli. */
export function followUpMessage(order: { customer_name: string; order_number: string; total: number }): string {
  return `Halo ${order.customer_name}, kami dari MiniShop ingin menindaklanjuti pesanan Anda ${order.order_number} dengan total ${formatRupiah(order.total)}. Terima kasih!`;
}
