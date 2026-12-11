import React from 'react';
import { ArrowRight, ShieldCheck, TrendingUp } from 'lucide-react';
import type { Product } from '../types';
import heroBg from '../assets/hero-bg.webp';
import { formatRupiah } from '../utils/formatters';
import { getEffectivePrice } from '../utils/pricing';

interface BannerProps {
  onExploreClick: () => void;
  productCount?: number;
  /** Produk populer acak yang ditampilkan di sisi kanan hero. */
  featuredProduct?: Product;
  onSelectProduct?: (product: Product) => void;
}

/** Hero beranda: latar biru muda, headline, CTA, dan produk terpopuler. */
export const Banner: React.FC<BannerProps> = ({ onExploreClick, productCount, featuredProduct, onSelectProduct }) => (
  <section
    className="relative overflow-hidden rounded-2xl border border-line bg-primary-soft bg-cover bg-right"
    style={{ backgroundImage: `url(${heroBg})` }}
  >
    <div className="relative z-10 grid md:grid-cols-[1fr_auto] items-center gap-8 px-6 py-10 sm:px-10 sm:py-14">
      <div className="max-w-xl space-y-5 text-left">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold text-primary shadow-sm">
          <ShieldCheck className="w-4 h-4" />
          Belanja mudah, tanpa perlu daftar akun
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.1] text-ink">
          Perangkat harian dengan <span className="text-primary">presisi fungsi.</span>
        </h1>
        <p className="text-sm sm:text-base text-ink/70 leading-relaxed max-w-md">
          Produk pilihan untuk kebutuhan digital, gaya, dan ruang kerja Anda dengan harga bersahabat.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onExploreClick}
            className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-primary text-white text-sm font-semibold shadow-lg shadow-primary/25 hover:bg-primary-hover active:scale-[0.98] transition cursor-pointer"
          >
            Mulai Belanja Sekarang
            <ArrowRight className="w-4 h-4" />
          </button>
          {productCount !== undefined && productCount > 0 && (
            <span className="text-xs font-medium text-muted">{productCount} produk siap dikirim</span>
          )}
        </div>
      </div>

      {featuredProduct && (
        <button
          type="button"
          onClick={() => onSelectProduct?.(featuredProduct)}
          className="hidden md:block w-60 lg:w-72 rotate-2 hover:rotate-0 transition-transform duration-300 text-left cursor-pointer"
          aria-label={`Lihat produk terpopuler: ${featuredProduct.name}`}
        >
          <div className="rounded-2xl bg-white p-3 shadow-2xl shadow-primary/20 ring-1 ring-white/60">
            <div className="relative aspect-square overflow-hidden rounded-xl bg-canvas">
              <img
                src={featuredProduct.images[0]?.image_url}
                alt={featuredProduct.name}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                <TrendingUp className="w-3.5 h-3.5" /> Terpopuler
              </span>
            </div>
            <div className="px-1 pt-3 pb-1">
              <p className="text-sm font-semibold text-ink line-clamp-1">{featuredProduct.name}</p>
              <p className="mt-0.5 text-sm font-bold text-primary">{formatRupiah(getEffectivePrice(featuredProduct))}</p>
            </div>
          </div>
        </button>
      )}
    </div>
  </section>
);
