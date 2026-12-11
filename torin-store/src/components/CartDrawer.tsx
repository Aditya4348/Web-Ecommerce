import React from 'react';
import { X, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { formatRupiah } from '../utils/formatters';
import { getEffectivePrice } from '../utils/pricing';
import { useCart } from '../hooks/useCart';
import { useNavigate } from 'react-router';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
}) => {
  const { items, subtotal: totalAmount, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();

  if (!isOpen) return null;


  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-ink/40 backdrop-blur-xs transition-opacity"
      />

      {/* Slide-out Drawer */}
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="p-5 border-b border-line flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-ink" />
            <h3 className="font-bold text-base text-ink">Keranjang Belanja</h3>
            <span className="text-xs bg-canvas font-semibold px-2 py-0.5 rounded-full text-muted">
              {items.length} item
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-muted hover:text-ink rounded-full hover:bg-canvas transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length > 0 ? (
            items.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="flex gap-3.5 p-3 rounded-2xl border border-line hover:border-line transition-colors"
              >
                <img
                  src={product.images?.[0]?.image_url}
                  alt={product.name}
                  className="w-18 h-18 rounded-xl object-cover bg-canvas shrink-0"
                />
                <div className="flex-1 flex flex-col justify-between text-left">
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-semibold text-ink line-clamp-1">
                      {product.name}
                    </h4>
                    <p className="text-xs font-bold text-ink">
                      {formatRupiah(getEffectivePrice(product))}
                    </p>
                    {quantity >= product.stock ? (
                      <p className="text-[11px] font-medium text-amber-600">
                        Jumlah maksimal sesuai stok ({product.stock})
                      </p>
                    ) : (
                      product.stock - quantity <= 3 && (
                        <p className="text-[11px] text-muted">
                          Stok tersisa {product.stock - quantity}
                        </p>
                      )
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-2">
                    {/* Quantity controls */}
                    <div className="flex items-center border border-line rounded-lg overflow-hidden">
                      <button
                        onClick={() => updateQuantity(product.id, quantity - 1)}
                        aria-label="Kurangi jumlah"
                        className="px-2.5 py-0.5 text-xs font-bold text-muted hover:bg-canvas cursor-pointer"
                      >
                        -
                      </button>
                      <span className="px-2 text-xs font-semibold text-ink">
                        {quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(product.id, quantity + 1)}
                        disabled={quantity >= product.stock}
                        aria-label="Tambah jumlah"
                        className="px-2.5 py-0.5 text-xs font-bold text-muted hover:bg-canvas cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(product.id)}
                      className="text-muted hover:text-rose-600 transition-colors cursor-pointer p-1"
                      title="Hapus"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-3">
              <div className="w-14 h-14 rounded-full bg-canvas flex items-center justify-center text-muted">
                <ShoppingBag className="w-6 h-6 stroke-[1.5]" />
              </div>
              <h4 className="text-sm font-bold text-ink">Keranjang Masih Kosong</h4>
              <p className="text-xs text-muted max-w-xs">
                Pilih barang favoritmu dari katalog dan klik tombol beli untuk menambahkannya ke sini.
              </p>
            </div>
          )}
        </div>

        {/* Footer & Checkout */}
        {items.length > 0 && (
          <div className="p-5 border-t border-line space-y-3 bg-canvas/70">
            <div className="flex justify-between items-center text-xs text-muted">
              <span>Subtotal Produk</span>
              <span className="font-semibold text-ink">{formatRupiah(totalAmount)}</span>
            </div>
            <div className="flex justify-between items-center text-xs text-muted">
              <span>Estimasi Pengiriman</span>
              <span className="text-emerald-600 font-semibold">Gratis</span>
            </div>
            <div className="flex justify-between items-center text-sm font-extrabold text-ink pt-2 border-t border-line">
              <span>Total Tagihan</span>
              <span className="text-base">{formatRupiah(totalAmount)}</span>
            </div>

            <button
              onClick={() => {
                onClose();
                navigate('/checkout');
              }}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full bg-primary text-white text-xs font-bold hover:bg-primary-hover active:scale-95 transition-all shadow-md cursor-pointer"
            >
              <span>Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
