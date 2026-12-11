import React from 'react';
import { Link } from 'react-router';
import { Logo } from './Logo';

const NAV_LINKS = [
  { to: '/', label: 'Beranda' },
  { to: '/#kategori', label: 'Kategori' },
  { to: '/favorites', label: 'Favorit' },
  { to: '/orders', label: 'Lacak Pesanan' },
];

export const Footer: React.FC = () => (
  <footer className="mt-12 border-t border-line bg-surface text-left">
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 sm:grid-cols-3 gap-8">
      <div className="space-y-3 sm:col-span-2">
        <Logo />
        <p className="text-sm text-muted max-w-sm">
          Toko online sederhana untuk kebutuhan elektronik, fashion, aksesoris, dan ruang kerja Anda.
        </p>
      </div>
      <div>
        <h2 className="text-sm font-bold text-ink">Navigasi</h2>
        <ul className="mt-3 space-y-2">
          {NAV_LINKS.map((link) => (
            <li key={link.label}>
              <Link to={link.to} className="text-sm text-muted hover:text-primary">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
    <div className="border-t border-line">
      <p className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-5 text-xs text-muted">
        © {new Date().getFullYear()} MiniShop. All rights reserved.
      </p>
    </div>
  </footer>
);
