import React, { useMemo, useState } from 'react';
import { 
  ArrowLeft, 
  Plus, 
  Minus, 
  ShoppingBag, 
  Check, 
  Truck, 
  ShieldCheck, 
  RotateCcw,
  Share2,
  Heart,
  ImageOff
} from 'lucide-react';
import type {
  Product,
  ProductDetail as ProductDetailData,
  ProductDetailView,
} from '../types';
import { formatRupiah } from '../utils/formatters';
import { ProductCard } from './ProductCard';
import { useProductDetailQuery } from '../hooks/useStoreQueries';
import { useCart } from '../hooks/useCart';
import { useNavigate } from 'react-router';

interface ProductDetailProps {
  productId: string;
  allProducts: Product[];
  onBack: () => void;
  onAddToCart: (product: Product, quantity?: number) => void;
  onSelectProduct: (product: Product) => void;
}



function toProductDetailView(product: ProductDetailData): ProductDetailView {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    price: product.sale_price ?? product.base_price,
    originalPrice: product.sale_price != null ? product.base_price : undefined,
    image: product.images[0]?.image_url ?? '',
    gallery: product.images.map((image) => image.image_url),
    isNew: Boolean(product.is_new),
    sku: product.sku,
    soldCount: product.sold_count ?? 0,
    description: product.summary ?? product.description ?? '',
    fullDescription: product.description,
    inStock: product.is_in_stock,
    specifications: (product.specifications ?? []).map((spec) => ({
      label: spec.spec_label,
      value: spec.spec_value,
    })),
  };
}

export const ProductDetail: React.FC<ProductDetailProps> = ({
  productId,
  allProducts,
  onBack,
  onAddToCart,
  onSelectProduct,
}) => {
  const productQuery = useProductDetailQuery(productId);
  const apiProduct = productQuery.data;
  const product = useMemo(
    () => (apiProduct ? toProductDetailView(apiProduct) : undefined),
    [apiProduct],
  );

  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState<number>(1);
  const { getQuantity, getRemainingStock } = useCart();
  const navigate = useNavigate();
  const inCart = apiProduct ? getQuantity(apiProduct.id) : 0;
  const remainingStock = apiProduct ? getRemainingStock(apiProduct) : 0;
  const canAdd = remainingStock > 0;
  // Jumlah yang dipilih tidak boleh melebihi sisa stok (stok − yang sudah di cart)
  const selectedQuantity = Math.max(1, Math.min(quantity, remainingStock));
  const [activeTab, setActiveTab] = useState<'desc' | 'specs' | 'shipping'>('desc');
  const [isCopied, setIsCopied] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [addedSuccess, setAddedSuccess] = useState(false);

  // Reset pilihan saat produk berganti (adjust state during render, tanpa effect)
  const [prevProduct, setPrevProduct] = useState<typeof product>(undefined);
  if (product !== prevProduct) {
    setPrevProduct(product);
    if (product) {
      setSelectedImage(product.gallery[0] ?? product.image);
      setQuantity(1);
    }
  }

  const images = product?.gallery.length ? product.gallery : product ? [product.image] : [];

  // Related products from same category, excluding current product
  const relatedProducts = product
    ? allProducts
        .filter((p) => p.category.id === product.category.id && p.id !== product.id)
        .slice(0, 3)
    : [];

  const handleAddToCart = () => {
    if (!apiProduct || !canAdd) return;
    onAddToCart(apiProduct, selectedQuantity);
    setQuantity(1);
    setAddedSuccess(true);
    setTimeout(() => setAddedSuccess(false), 1500);
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  if (productQuery.isPending) {
    return <p className="py-16 text-center text-sm text-muted">Memuat detail produk...</p>;
  }

  if (productQuery.isError) {
    return (
      <div role="alert" className="py-16 text-center text-sm text-red-600">
        Gagal memuat detail produk: {productQuery.error.message}
      </div>
    );
  }

  if (!product || !apiProduct) {
    return <p className="py-16 text-center text-sm text-muted">Produk tidak ditemukan.</p>;
  }

  return (
    <div className="w-full text-left pb-8">
      <div>
        {/* Navigation & Breadcrumb */}
        <div className="flex items-center justify-between gap-4 mb-5 sm:mb-8 pb-4 border-b border-line">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-semibold text-muted hover:text-ink transition-colors cursor-pointer group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            <span>Kembali ke Katalog</span>
          </button>

          {/* Breadcrumb: disembunyikan di mobile (judul produk sudah tampil di bawah) */}
          <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-2 min-w-0 text-xs text-muted">
            <span className="shrink-0">MiniShop</span>
            <span aria-hidden="true">/</span>
            <span className="shrink-0">{product.category.name}</span>
            <span aria-hidden="true">/</span>
            <span className="text-ink truncate">{product.name}</span>
          </nav>
        </div>

        {/* Product Core Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 lg:gap-14 items-start">
          {/* Left Column: Gallery & Visuals */}
          <div className="lg:col-span-7 space-y-4">
            {/* Main Stage Image */}
            <div className="relative aspect-4/3 rounded-3xl overflow-hidden bg-white border border-line shadow-xs">
              {selectedImage ? (
                <img
                  src={selectedImage}
                  alt={product.name}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-line" aria-label="Tidak ada gambar">
                  <ImageOff className="w-12 h-12" />
                </div>
              )}

              {/* Status Badge */}
              <div className="absolute top-4 left-4 flex gap-2">
                {product.originalPrice && (
                  <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-red-500 text-white">
                    -{Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                  </span>
                )}
                {product.isNew && (
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-canvas text-ink border border-line">
                    Koleksi Baru
                  </span>
                )}
              </div>

              {/* Share & Like actions */}
              <div className="absolute top-4 right-4 flex gap-2">
                <button
                  onClick={handleShare}
                  className="w-9 h-9 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-muted hover:text-ink hover:bg-white shadow-xs transition-colors"
                  title="Salin tautan produk"
                >
                  {isCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => setIsLiked(!isLiked)}
                  className="w-9 h-9 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-muted hover:text-rose-600 hover:bg-white shadow-xs transition-colors"
                  title="Simpan favorit"
                >
                  <Heart className={`w-4 h-4 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
                </button>
              </div>
            </div>

            {/* Thumbnail Row */}
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(img)}
                    className={`relative w-20 h-20 rounded-xl overflow-hidden bg-white border-2 transition-all cursor-pointer shrink-0 ${
                      selectedImage === img
                        ? 'border-primary ring-2 ring-primary/15'
                        : 'border-transparent hover:border-line opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt={`Sudut ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Trust and shipping info under media */}
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 pt-4 border-t border-line">
              {[
                { icon: Truck, title: 'Kurir Kilat', text: 'Estimasi 1-3 hari sampai' },
                { icon: ShieldCheck, title: '100% Orisinal', text: 'Kualitas lolos inspeksi' },
                { icon: RotateCcw, title: 'Garansi 14 Hari', text: 'Ganti unit bila cacat pabrik' },
              ].map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex sm:block items-center gap-3 p-3 bg-surface rounded-xl border border-line">
                  <span className="w-9 h-9 sm:w-auto sm:h-auto shrink-0 rounded-lg sm:rounded-none bg-primary-soft sm:bg-transparent flex items-center justify-center sm:block sm:mb-1">
                    <Icon className="w-4 h-4 text-primary" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-ink">{title}</span>
                    <span className="block text-[11px] text-muted">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Column: Information, Pricing & Buying Options */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-widest text-muted">
                  {product.sku || 'SKU-001'}
                </span>
                <span className="text-xs font-medium text-muted">
                  {product.soldCount > 0 ? `${product.soldCount} terjual` : 'Belum ada penjualan'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink leading-snug">
                {product.name}
              </h1>

              <p className="text-xs sm:text-sm text-muted leading-relaxed pt-1">
                {product.description}
              </p>
            </div>

            {/* Price section */}
            <div className="p-4 bg-surface rounded-2xl border border-line flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="text-xs text-muted block mb-0.5">Harga Bersih</span>
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  <span className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${product.originalPrice ? 'text-primary' : 'text-ink'}`}>
                    {formatRupiah(product.price)}
                  </span>
                  {product.originalPrice && (
                    <span className="text-sm text-muted line-through">
                      {formatRupiah(product.originalPrice)}
                    </span>
                  )}
                </div>
              </div>

              <div>
                {product.inStock ? (
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Stok Tersedia
                  </span>
                ) : (
                  <span className="inline-flex items-center whitespace-nowrap px-3 py-1 rounded-full text-xs font-medium bg-canvas text-muted">
                    Stok Kosong
                  </span>
                )}
              </div>
            </div>

            {/* Quantity and Add to Cart Buttons */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                {/* Quantity Counter */}
                <div className="flex items-center border border-line bg-white rounded-xl overflow-hidden h-12 px-1">
                  <button
                    onClick={() => setQuantity(Math.max(1, selectedQuantity - 1))}
                    disabled={!canAdd || selectedQuantity <= 1}
                    aria-label="Kurangi jumlah"
                    className="w-9 h-full flex items-center justify-center text-muted hover:text-ink disabled:opacity-30 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center font-bold text-sm text-ink">
                    {canAdd ? selectedQuantity : 0}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(remainingStock, selectedQuantity + 1))}
                    disabled={!canAdd || selectedQuantity >= remainingStock}
                    aria-label="Tambah jumlah"
                    className="w-9 h-full flex items-center justify-center text-muted hover:text-ink disabled:opacity-30 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Primary Button */}
                <button
                  onClick={handleAddToCart}
                  disabled={!canAdd}
                  className={`flex-1 h-12 rounded-xl flex items-center justify-center gap-2 text-xs font-bold transition-all shadow-sm cursor-pointer ${
                    !canAdd
                      ? 'bg-canvas text-muted cursor-not-allowed'
                      : addedSuccess
                      ? 'bg-emerald-600 text-white'
                      : 'bg-primary text-white hover:bg-primary-hover active:scale-[0.98]'
                  }`}
                >
                  {addedSuccess ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Masuk keranjang</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>Tambah ke Keranjang</span>
                    </>
                  )}
                </button>
              </div>

              {product.inStock && (
                <p className={`text-xs ${canAdd ? 'text-muted' : 'font-medium text-amber-600'}`}>
                  {canAdd
                    ? `Stok tersisa ${remainingStock}`
                    : 'Semua stok sudah ada di keranjang'}
                  {inCart > 0 && ` · ${inCart} di keranjang`}
                </p>
              )}

              {/* Instant Buy button */}
              <button
                onClick={() => {
                  if (!apiProduct || !canAdd) return;
                  onAddToCart(apiProduct, selectedQuantity);
                  navigate('/checkout');
                }}
                disabled={!canAdd}
                className="w-full h-11 rounded-xl border border-primary text-ink text-xs font-bold hover:bg-canvas transition-colors cursor-pointer disabled:opacity-40"
              >
                Beli Langsung Sekarang
              </button>
            </div>

            {/* Accordion / Tab Details */}
            <div className="pt-4 border-t border-line">
              <div className="flex border-b border-line gap-6 text-xs font-semibold mb-4">
                <button
                  onClick={() => setActiveTab('desc')}
                  className={`pb-2.5 transition-colors cursor-pointer ${
                    activeTab === 'desc'
                      ? 'border-b-2 border-primary text-primary'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  Deskripsi
                </button>
                <button
                  onClick={() => setActiveTab('specs')}
                  className={`pb-2.5 transition-colors cursor-pointer ${
                    activeTab === 'specs'
                      ? 'border-b-2 border-primary text-primary'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  Spesifikasi
                </button>
                <button
                  onClick={() => setActiveTab('shipping')}
                  className={`pb-2.5 transition-colors cursor-pointer ${
                    activeTab === 'shipping'
                      ? 'border-b-2 border-primary text-primary'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  Pengiriman
                </button>
              </div>

              {/* Tab Content */}
              <div className="text-xs text-muted leading-relaxed min-h-30">
                {activeTab === 'desc' && (
                  <p>{product.fullDescription || product.description}</p>
                )}

                {activeTab === 'specs' && (
                  <div className="space-y-2">
                    {product.specifications && product.specifications.length > 0 ? (
                      product.specifications.map((s, idx) => (
                        <div
                          key={idx}
                          className="flex justify-between gap-4 py-2 border-b border-line text-xs"
                        >
                          <span className="text-muted">{s.label}</span>
                          <span className="font-semibold text-ink text-right">{s.value}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-muted">Spesifikasi standar pabrikan resmi.</p>
                    )}
                  </div>
                )}

                {activeTab === 'shipping' && (
                  <div className="space-y-2 text-muted">
                    <p>
                      <strong>Waktu Pemrosesan:</strong> Pesanan sebelum pukul 15.00 WIB dikirim pada hari yang sama.
                    </p>
                    <p>
                      <strong>Proteksi Paket:</strong> Bubble wrap ganda dan segel tamper-evident gratis tanpa biaya tambahan.
                    </p>
                    <p>
                      <strong>Kebijakan Retur:</strong> Penggantian unit jika terdapat cacat pabrik dalam kurun 14 hari setelah paket diterima.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section: Related Items */}
        {relatedProducts.length > 0 && (
          <div className="mt-20 pt-10 border-t border-line">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-base font-bold text-ink">Produk Serupa</h3>
                <p className="text-xs text-muted">Pilihan lain dalam kategori {product.category.name}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
              {relatedProducts.map((rel) => (
                <div
                  key={rel.id}
                  onClick={() => onSelectProduct(rel)}
                  className="cursor-pointer"
                >
                  <ProductCard
                    product={rel}
                    onAddToCart={(p) => onAddToCart(p)}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
