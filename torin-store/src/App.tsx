import { useState, useMemo } from 'react';
import type { Category, FilterState, Product } from './types';
import { Header } from './components/Header';
import { Banner } from './components/Banner';
import { CategoryBar } from './components/CategoryBar';
import { FilterSidebar } from './components/FilterSidebar';
import { ProductGrid } from './components/ProductGrid';
import { ProductDetail } from './components/ProductDetail';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { SlidersHorizontal } from 'lucide-react';
import { Link, Route, Routes, useLocation, useNavigate, useParams } from 'react-router';
import { useCategoriesQuery, useProductsQuery } from './hooks/useStoreQueries';
import { useCart } from './hooks/useCart';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderSuccessPage } from './pages/OrderSuccessPage';
import { AdminRoutes } from './pages/admin/AdminRoutes';

// Opsi "Semua Kategori" tidak dikirim backend, jadi ditambahkan di sisi client
const ALL_CATEGORY: Category = { id: 'all', name: 'Semua Kategori', icon_name: 'LayoutGrid' };

const INITIAL_FILTERS: FilterState = {
  searchQuery: '',
  selectedCategory: 'all',
  minPrice: 0,
  maxPrice: 3000000,
  onlyInStock: false,
  sortBy: 'featured',
};

/** Halaman detail: ambil id dari URL `/products/:id`. */
function ProductDetailRoute(props: Omit<React.ComponentProps<typeof ProductDetail>, 'productId'>) {
  const { id = '' } = useParams();
  return <ProductDetail key={id} productId={id} {...props} />;
}

function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return (
    <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-20 text-center space-y-3">
      <h1 className="text-xl font-bold text-neutral-900">{title}</h1>
      <p className="text-sm text-neutral-500">{description}</p>
      <Link to="/" className="inline-block text-sm font-semibold text-neutral-900 underline">
        Kembali ke katalog
      </Link>
    </main>
  );
}

/** Halaman toko (katalog, detail, checkout, konfirmasi) dengan header, footer, dan cart. */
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
    maxPrice: filters.maxPrice,
    onlyInStock: filters.onlyInStock,
    sortBy: filters.sortBy,
  });
  const products = DataProduct.data?.data ?? [];
  const categories = useMemo(
    () => [ALL_CATEGORY, ...(DataCategory.data ?? [])],
    [DataCategory.data],
  );

  // Handle filter changes
  const handleFilterChange = (newFilters: Partial<FilterState>) => {
    // If user searches while on a product detail page, go back to catalog to see results
    if (newFilters.searchQuery !== undefined && location.pathname !== '/') {
      navigate('/');
    }
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  // Reset filters
  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  const openProduct = (product: Product) => {
    navigate(`/products/${product.id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cart: jumlah otomatis dibatasi stok di CartContext
  const handleAddToCart = (product: Product, quantity: number = 1) => {
    addItem(product, quantity);
  };

  const scrollToProducts = () => {
    const el = document.getElementById('products-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#fafaf9] flex flex-col font-sans text-neutral-900 selection:bg-neutral-900 selection:text-white">
      {/* 1. Header with prominent Search & Cart */}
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

      <Routes>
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
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/orders/:orderNumber" element={<OrderSuccessPage />} />
        <Route
          path="*"
          element={<PlaceholderPage title="Halaman tidak ditemukan" description="Alamat yang Anda buka tidak tersedia." />}
        />
        <Route
          path="/"
          element={
        <>
          {/* 2. Banner di bawah Header */}
          <Banner onExploreClick={scrollToProducts} />

          {/* 3. Kategori di bawah Banner */}
          {DataCategory.isError && (
            <p role="alert" className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4 text-xs text-red-600">
              Gagal memuat kategori: {DataCategory.error.message}
            </p>
          )}
          <CategoryBar
            categories={categories}
            selectedCategory={filters.selectedCategory}
            onSelectCategory={(categoryId) => handleFilterChange({ selectedCategory: categoryId })}
          />

          {/* 4. Konten Utama: Filter di Kiri, List Barang di Kanan */}
          <main id="products-section" className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
            {/* Mobile Filter Toggle Button */}
            <div className="lg:hidden mb-4">
              <button
                onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white border border-neutral-200 text-xs font-semibold text-neutral-800 shadow-xs hover:bg-neutral-100 transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>{isMobileFilterOpen ? 'Tutup Filter' : 'Buka Filter & Preferensi'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
              {/* Kolom Kiri: Sidebar Filter */}
              <div className={`lg:block ${isMobileFilterOpen ? 'block' : 'hidden'} lg:col-span-1`}>
                <FilterSidebar
                  categories={categories}
                  filters={filters}
                  onFilterChange={handleFilterChange}
                  onResetFilters={handleResetFilters}
                  totalProductsCount={DataProduct.data?.meta.total ?? 0}
                />
              </div>

              {/* Kolom Kanan: List Barang / Grid Produk */}
              <div className="lg:col-span-3">
                {DataProduct.isPending ? (
                  <p className="py-12 text-center text-sm text-neutral-500">Memuat produk...</p>
                ) : DataProduct.isError ? (
                  <p role="alert" className="py-12 text-center text-sm text-red-600">
                    Gagal memuat produk: {DataProduct.error.message}
                  </p>
                ) : (
                  <ProductGrid
                    products={products}
                    filters={filters}
                    onFilterChange={handleFilterChange}
                    onResetFilters={handleResetFilters}
                    onAddToCart={(p) => handleAddToCart(p, 1)}
                    onSelectProduct={openProduct}
                  />
                )}
              </div>
            </div>
          </main>
        </>
          }
        />
      </Routes>

      {/* 5. Footer */}
      <Footer />

      {/* 7. Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
      />
    </div>
  );
}

/** Admin memakai layout sendiri; selain itu tampilkan toko. */
function App() {
  const location = useLocation();
  return location.pathname.startsWith('/admin') ? <AdminRoutes /> : <Storefront />;
}

export default App;
