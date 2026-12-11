import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { Loader2, Lock } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { adminApi } from '../../services/adminApi';
import { setAdminToken, useAdminToken } from '../../lib/adminAuth';
import { ApiError } from '../../lib/axios';

export const AdminLoginPage: React.FC = () => {
  const token = useAdminToken();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const login = useMutation({
    mutationFn: () => adminApi.login(email.trim(), password),
    onSuccess: (data) => {
      setAdminToken(data.token);
      navigate('/admin/products', { replace: true });
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 422) setError('Email atau password salah.');
      else if (err instanceof ApiError && err.status === 403) setError('Akun ini bukan admin.');
      else if (err instanceof ApiError && err.status === 429) setError('Terlalu banyak percobaan. Coba lagi sebentar.');
      else setError(err.message);
    },
  });

  if (token) {
    return <Navigate to="/admin/products" replace />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Email dan password wajib diisi.');
      return;
    }
    login.mutate();
  };

  return (
    <div className="min-h-screen bg-[#fafaf9] flex items-center justify-center px-4 font-sans">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="w-full max-w-sm bg-white rounded-2xl border border-neutral-200/80 p-8 space-y-5 shadow-xs text-left"
      >
        <div className="space-y-2 text-center">
          <div className="w-12 h-12 mx-auto rounded-xl bg-neutral-950 text-white flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-lg font-bold text-neutral-950">Login Admin</h1>
          <p className="text-xs text-neutral-500">Kelola produk dan order MiniShop.</p>
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
            {error}
          </p>
        )}

        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-xs font-semibold text-neutral-800">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm focus:outline-none focus:border-neutral-900"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="password" className="block text-xs font-semibold text-neutral-800">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm focus:outline-none focus:border-neutral-900"
          />
        </div>

        <button
          type="submit"
          disabled={login.isPending}
          className="w-full h-11 rounded-xl bg-neutral-950 text-white text-sm font-bold hover:bg-neutral-800 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
        >
          {login.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
          Masuk
        </button>

        <Link to="/" className="block text-center text-xs text-neutral-500 hover:text-neutral-900">
          ← Kembali ke toko
        </Link>
      </form>
    </div>
  );
};
