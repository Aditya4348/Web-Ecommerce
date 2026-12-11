import { useEffect, useMemo, useState } from 'react';
import type { Category, FilterState, Product } from './types';
import { Header } from './components/Header';
import { Banner } from './components/Banner';
import { CategoryBar } from './components/CategoryBar';
import { FilterSidebar } from './components/FilterSidebar';
import { ProductGrid } from './components/ProductGrid';
import { ProductDetail } from './components/ProductDetail';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { BottomNav, SideNav } from './components/SideNav';
import { SlidersHorizontal } from 'lucide-react';
import { Link, Route, Routes, useLocation, useNavigate, useParams } from 'react-router';
import { useCategoriesQuery, useProductsQuery } from './hooks/useStoreQueries';
import { useCart } from './hooks/useCart';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderSuccessPage } from './pages/OrderSuccessPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { AdminRoutes } from './pages/admin/AdminRoutes';
import { PRICE_LIMIT } from './utils/catalog';

// Opsi "Semua Kategori" tidak dikirim backend, jadi ditambahkan di sisi client
const ALL_CATEGORY: Category = { id: 'all', name: 'Semua Kategori', icon_name: 'LayoutGrid' };

const PRODUCTS_PER_PAGE = 12;

const INITIAL_FILTERS: FilterState = {
  searchQuery: '',
  selectedCategory: 'all',
  minPrice: 0,
  maxPrice: PRICE_LIMIT,
  onlyInStock: false,
  sortBy: 'featured',
  page: 1,
};

/** Halaman detail: ambil id dari URL `/products/:id`. */
function ProductDetailRoute(props: Omit<React.ComponentProps<typeof ProductDetail>, 'productId'>) {
  const { id = '' } = useParams();
  return <ProductDetail key={id} productId={id} {...props} />;
}

function NotFoundPage() {
  return (
    <div className="max-w-3xl mx-auto w-full py-20 text-center space-y-3">
      <h1 className="text-xl font-bold text-ink">Halaman tidak ditemukan</h1>
      <p className="text-sm text-muted">Alamat yang Anda buka tidak tersedia.</p>
      <Link to="/" className="inline-block text-sm font-semibold text-primary hover:underline">
        Kembali ke beranda
      </Link>
    </div>
  );
}

const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

/** Halaman toko dengan header, navigasi samping/bawah, footer, dan keranjang. */
function Storefront() {
  const navigate = useNavigate();
  const location = useLocation();
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const { addItem, totalItems: totalCartCount } = useCart();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const DataCategory = useCategoriesQuery();
  const DataProduct = useProductsQuery({
    search: filters.searchQuery.trim() || undefined,
    category: filters.selectedCategory === 'all' ? undefined : filters.selectedCategory,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice >= PRICE_LIMIT ? undefined : filters.maxPrice,
    onlyInStock: filters.onlyInStock,
    sortBy: filters.sortBy,
    page: filters.page,
    limit: PRODUCTS_PER_PAGE,
  });
  const products = DataProduct.data?.data ?? [];

  // Produk populer acak untuk hero (dipilih sekali per kunjungan, tidak berganti saat filter berubah)
  const FeaturedQuery = useProductsQuery({ sortBy: 'featured', limit: 24 });
  const [heroSeed] = useState(() => Math.random());
  const heroProduct = useMemo(() => {
    const popular = (FeaturedQuery.data?.data ?? []).filter((p) => p.is_popular && p.stock > 0 && p.images[0]?.image_url);
    return popular.length > 0 ? popular[Math.floor(heroSeed * popular.length)] : undefined;
  }, [FeaturedQuery.data, heroSeed]);
  const categories = useMemo(() => [ALL_CATEGORY, ...(DataCategory.data ?? [])], [DataCategory.data]);
  const totalProducts = useMemo(
    () => DataCategory.data?.reduce((sum, category) => sum + (category.CategoryCount ?? 0), 0),
    [DataCategory.data],
  );

  // Link "/#kategori" dari navigasi: gulir ke bagian kategori
  useEffect(() => {
    if (location.pathname === '/' && location.hash) {
      scrollToId(location.hash.slice(1));
    }
  }, [location.pathname, location.hash]);

  // Perubahan filter apa pun kembali ke halaman 1, kecuali yang mengubah halaman
  const handleFilterChange = (newFilters: Partial<FilterState>) => {
    if (newFilters.searchQuery !== undefined && location.pathname !== '/') {
      navigate('/');
    }
    setFilters((prev) => ({ ...prev, ...newFilters, page: newFilters.page ?? 1 }));
  };

  const handleResetFilters = () => setFilters(INITIAL_FILTERS);

  const openProduct = (product: Product) => {
    navigate(`/products/${product.id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Jumlah otomatis dibatasi stok di CartContext
  const handleAddToCart = (product: Product, quantity: number = 1) => {
    addItem(product, quantity);
  };

  const catalog = (
    <div className="space-y-6">
      <Banner
        onExploreClick={() => scrollToId('products-section')}
        productCount={totalProducts}
        featuredProduct={heroProduct}
        onSelectProduct={openProduct}
      />

      {DataCategory.isError && (
        <p role="alert" className="text-xs text-red-600">Gagal memuat kategori: {DataCategory.error.message}</p>
      )}
      <CategoryBar
        categories={categories}
        selectedCategory={filters.selectedCategory}
        onSelectCategory={(categoryId) => {
          handleFilterChange({ selectedCategory: categoryId });
          scrollToId('products-section');
        }}
      />

      <section id="products-section" className="scroll-mt-24">
        <div className="lg:hidden mb-4">
          <button
            type="button"
            onClick={() => setIsMobileFilterOpen((open) => !open)}
            aria-expanded={isMobileFilterOpen}
            className="w-full h-11 flex items-center justify-center gap-2 rounded-xl bg-surface border border-line text-sm font-semibold text-ink cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            {isMobileFilterOpen ? 'Tutup filter' : 'Filter & urutkan'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 items-start">
          <div className={`${isMobileFilterOpen ? 'block' : 'hidden'} lg:block`}>
            <FilterSidebar
              categories={categories}
              filters={filters}
              onFilterChange={handleFilterChange}
              onResetFilters={handleResetFilters}
            />
          </div>

          <div className="min-w-0">
            {DataProduct.isPending ? (
              <p className="py-16 text-center text-sm text-muted">Memuat produk...</p>
            ) : DataProduct.isError ? (
              <p role="alert" className="py-16 text-center text-sm text-red-600">
                Gagal memuat produk: {DataProduct.error.message}
              </p>
            ) : (
              <ProductGrid
                products={products}
                meta={DataProduct.data.meta}
                onPageChange={(page) => {
                  handleFilterChange({ page });
                  scrollToId('products-section');
                }}
                onResetFilters={handleResetFilters}
                onAddToCart={(product) => handleAddToCart(product, 1)}
                onSelectProduct={openProduct}
              />
            )}
          </div>
        </div>
      </section>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas flex flex-col font-sans text-ink selection:bg-primary selection:text-white">
      <Header
        searchQuery={filters.searchQuery}
        onSearchChange={(query) => handleFilterChange({ searchQuery: query })}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onLogoClick={() => {
          navigate('/');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <div className="flex-1 w-full max-w-[1400px] mx-auto flex gap-6 px-4 sm:px-6 lg:px-8 py-6">
        <SideNav />
        <div className="flex-1 min-w-0">
          <Routes>
            <Route path="/" element={catalog} />
            <Route
              path="/products/:id"
              element={
                <ProductDetailRoute
                  allProducts={products}
                  onBack={() => navigate('/')}
                  onAddToCart={handleAddToCart}
                  onSelectProduct={openProduct}
                />
              }
            />
            <Route
              path="/favorites"
              element={<FavoritesPage onAddToCart={(product) => handleAddToCart(product, 1)} onSelectProduct={openProduct} />}
            />
            <Route path="/orders" element={<TrackOrderPage />} />
            <Route path="/orders/:orderNumber" element={<OrderSuccessPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>
      </div>

      <div className="pb-16 lg:pb-0">
        <Footer />
      </div>
      <BottomNav />

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </div>
  );
}

/** Admin memakai layout sendiri; selain itu tampilkan toko. */
function App() {
  const location = useLocation();
  return location.pathname.startsWith('/admin') ? <AdminRoutes /> : <Storefront />;
}

export default App;
