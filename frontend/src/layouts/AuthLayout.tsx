import React from 'react';
import { Link, Outlet } from 'react-router-dom';

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-surface flex flex-col justify-between p-4 sm:p-6">
      <header className="max-w-7xl w-full mx-auto flex items-center justify-between py-2">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-md bg-primary text-on-primary flex items-center justify-center shadow-sm">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              confirmation_number
            </span>
          </span>
          <span className="font-headline text-title-lg text-on-surface">1Zone</span>
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-muted hover:text-primary transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-title-md">arrow_back</span>
          <span>Về trang chủ</span>
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center py-8">
        <Outlet />
      </main>

      <footer className="text-center font-body text-body-md text-on-surface-muted py-4">
        © 2026 1Zone Events • Nền tảng Quản lý Sự kiện &amp; Bán vé QR
      </footer>
    </div>
  );
};
