import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { Search, ShoppingCart, UserCog, X } from 'lucide-react';
import { Logo } from './Logo';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  onLogoClick?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ searchQuery, onSearchChange, cartCount, onOpenCart, onLogoClick }) => {
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Ctrl+K / Cmd+K untuk fokus ke pencarian
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const searchField = (
    <div className="relative flex-1 flex items-center">
      <Search className="absolute left-3.5 w-4 h-4 text-muted pointer-events-none" />
      <input
        ref={searchInputRef}
        type="search"
        aria-label="Cari produk"
        placeholder="Cari produk..."
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        className="w-full h-11 rounded-xl bg-canvas border border-line pl-10 pr-20 text-sm text-ink placeholder:text-muted focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
      />
      {searchQuery ? (
        <button
          type="button"
          onClick={() => onSearchChange('')}
          aria-label="Hapus pencarian"
          className="absolute right-3 p-1 rounded-full text-muted hover:text-ink cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      ) : (
        <kbd className="hidden md:inline-flex absolute right-3 items-center gap-1 rounded-md border border-line bg-white px-1.5 py-0.5 text-[10px] font-medium text-muted">
          Ctrl K
        </kbd>
      )}
    </div>
  );

  return (
    <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md border-b border-line">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-18 flex items-center gap-4 lg:gap-8">
        <button type="button" onClick={onLogoClick} className="shrink-0 cursor-pointer" aria-label="MiniShop, ke beranda">
          <Logo />
        </button>

        <div className="hidden sm:flex flex-1 max-w-2xl">{searchField}</div>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Keranjang, ${cartCount} barang`}
            className="relative w-11 h-11 flex items-center justify-center rounded-xl text-ink hover:bg-primary-soft hover:text-primary cursor-pointer"
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute top-1 right-1 min-w-5 h-5 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </button>
          <span className="hidden sm:block w-px h-7 bg-line mx-1" />
          <Link
            to="/admin"
            className="hidden sm:inline-flex items-center gap-2 h-11 px-3 rounded-xl text-sm font-medium text-muted hover:bg-primary-soft hover:text-primary"
          >
            <UserCog className="w-5 h-5" />
            <span className="hidden md:inline">Admin</span>
          </Link>
        </div>
      </div>

      <div className="sm:hidden px-4 pb-3">{searchField}</div>
    </header>
  );
};
