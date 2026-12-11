import React from 'react';
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router';
import { LogOut, Package, Receipt, Store } from 'lucide-react';
import { clearAdminToken, useAdminToken } from '../../lib/adminAuth';
import { useAdminMeQuery } from '../../hooks/useAdminQueries';
import { adminApi } from '../../services/adminApi';
import { useQueryClient } from '@tanstack/react-query';

/** Guard + kerangka halaman admin. Tanpa token → ke halaman login. */
export const AdminLayout: React.FC = () => {
  const token = useAdminToken();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const me = useAdminMeQuery(Boolean(token));

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    try {
      await adminApi.logout();
    } catch {
      // token mungkin sudah tidak berlaku; tetap logout di sisi client
    }
    clearAdminToken();
    queryClient.removeQueries({ queryKey: ['admin'] });
    navigate('/admin/login', { replace: true });
  };

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
      isActive ? 'bg-primary text-white' : 'text-muted hover:bg-canvas'
    }`;

  return (
    <div className="min-h-screen bg-canvas text-ink font-sans">
      <header className="sticky top-0 z-30 bg-white border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 sm:gap-6 min-w-0">
            <Link to="/admin/products" className="flex items-center gap-2 shrink-0">
              <span className="w-9 h-9 rounded-xl bg-ink text-white flex items-center justify-center font-extrabold text-sm">M</span>
              <span className="hidden sm:block font-extrabold text-sm tracking-tight">Admin</span>
            </Link>
            <nav className="flex items-center gap-1 overflow-x-auto">
              <NavLink to="/admin/products" className={navClass}>
                <Package className="w-4 h-4" /> Produk
              </NavLink>
              <NavLink to="/admin/orders" className={navClass}>
                <Receipt className="w-4 h-4" /> Order
              </NavLink>
            </nav>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="hidden md:block text-xs text-muted truncate max-w-48">{me.data?.email}</span>
            <Link to="/" className="p-2 rounded-xl text-muted hover:bg-canvas" title="Lihat toko">
              <Store className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-muted hover:bg-canvas cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
};
