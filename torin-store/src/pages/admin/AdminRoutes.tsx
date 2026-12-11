import React from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { AdminLayout } from './AdminLayout';
import { AdminLoginPage } from './AdminLoginPage';
import { AdminProductsPage } from './AdminProductsPage';
import { AdminProductFormPage } from './AdminProductFormPage';
import { AdminOrdersPage } from './AdminOrdersPage';
import { AdminOrderDetailPage } from './AdminOrderDetailPage';

/** Semua route `/admin/*` (tanpa header/footer toko). */
export const AdminRoutes: React.FC = () => (
  <Routes>
    <Route path="/admin/login" element={<AdminLoginPage />} />
    <Route path="/admin" element={<AdminLayout />}>
      <Route index element={<Navigate to="products" replace />} />
      <Route path="products" element={<AdminProductsPage />} />
      <Route path="products/new" element={<AdminProductFormPage />} />
      <Route path="products/:id/edit" element={<AdminProductFormPage />} />
      <Route path="orders" element={<AdminOrdersPage />} />
      <Route path="orders/:id" element={<AdminOrderDetailPage />} />
      <Route path="*" element={<Navigate to="products" replace />} />
    </Route>
  </Routes>
);
