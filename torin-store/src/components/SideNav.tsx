import React from 'react';
import { NavLink } from 'react-router';
import { Heart, Home, LayoutGrid, PackageSearch } from 'lucide-react';
import { useFavorites } from '../hooks/useFavorites';

export interface NavItem {
  to: string;
  label: string;
  icon: React.ElementType;
  end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/#kategori', label: 'Kategori', icon: LayoutGrid },
  { to: '/favorites', label: 'Favorit', icon: Heart },
  { to: '/orders', label: 'Pesanan', icon: PackageSearch, end: true },
];

/** Badge jumlah favorit di ikon Favorit. */
function useNavBadge(to: string): number {
  const { favorites } = useFavorites();
  return to === '/favorites' ? favorites.length : 0;
}

function SideNavItem({ item }: { item: NavItem }) {
  const badge = useNavBadge(item.to);
  const Icon = item.icon;
  const isHash = item.to.includes('#');
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        `relative flex flex-col items-center gap-1.5 w-full py-3 rounded-2xl text-[11px] font-medium transition-colors ${
          isActive && !isHash ? 'bg-primary-soft text-primary shadow-sm' : 'text-muted hover:bg-canvas hover:text-ink'
        }`
      }
    >
      <Icon className="w-5 h-5" />
      {item.label}
      {badge > 0 && (
        <span className="absolute top-2 right-4 min-w-4 h-4 px-1 rounded-full bg-primary text-white text-[9px] font-bold flex items-center justify-center">
          {badge}
        </span>
      )}
    </NavLink>
  );
}

/** Navigasi samping (desktop). */
export const SideNav: React.FC = () => (
  <nav aria-label="Navigasi utama" className="hidden lg:flex flex-col items-center gap-2 w-24 shrink-0 sticky top-24 self-start">
    {NAV_ITEMS.map((item) => (
      <SideNavItem key={item.label} item={item} />
    ))}
  </nav>
);

function BottomNavItem({ item }: { item: NavItem }) {
  const badge = useNavBadge(item.to);
  const Icon = item.icon;
  const isHash = item.to.includes('#');
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        `relative flex-1 flex flex-col items-center gap-1 py-2 text-[10px] font-medium ${
          isActive && !isHash ? 'text-primary' : 'text-muted'
        }`
      }
    >
      <Icon className="w-5 h-5" />
      {item.label}
      {badge > 0 && (
        <span className="absolute top-1 left-1/2 ml-2 min-w-4 h-4 px-1 rounded-full bg-primary text-white text-[9px] font-bold flex items-center justify-center">
          {badge}
        </span>
      )}
    </NavLink>
  );
}

/** Navigasi bawah (mobile & tablet). */
export const BottomNav: React.FC = () => (
  <nav
    aria-label="Navigasi utama"
    className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-line flex pb-[env(safe-area-inset-bottom)]"
  >
    {NAV_ITEMS.map((item) => (
      <BottomNavItem key={item.label} item={item} />
    ))}
  </nav>
);
