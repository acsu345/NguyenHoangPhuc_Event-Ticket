import React from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';

export const AuthLayout: React.FC = () => {
  const location = useLocation();
  const isOrganizerPortal = location.pathname.startsWith('/organizer');
  const isAdminPortal = location.pathname.startsWith('/admin');
  const isInternalPortal = isOrganizerPortal || isAdminPortal;

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-sky-50 via-white to-rose-50 flex flex-col justify-between p-4 sm:p-6">
      {/* Decorative bright background blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-24 -left-24 w-96 h-96 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-1/3 -right-24 w-80 h-80 rounded-full bg-coral-accent/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-24 left-1/3 w-96 h-96 rounded-full bg-amber-300/15 blur-3xl"
      />

      {/* Top Navigation (No cross-links exposing Admin/Organizer from public auth) */}
      <header className="relative z-10 max-w-6xl w-full mx-auto flex flex-wrap items-center justify-between gap-3 py-2">
        <Link to="/" className="flex items-center gap-2.5 group">
          <span className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-sky-500 text-on-primary flex items-center justify-center shadow-md shadow-primary/20 group-hover:scale-105 transition-transform">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              confirmation_number
            </span>
          </span>
          <div className="flex flex-col">
            <span className="font-headline text-title-lg text-on-surface leading-tight">1Zone</span>
            <span className="font-label text-[11px] text-on-surface-muted leading-none">
              Events &amp; Smart QR
            </span>
          </div>
        </Link>

        <nav aria-label="Điều hướng xác thực" className="flex items-center gap-1.5 sm:gap-2">
          {isInternalPortal ? (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-label text-label-sm ${
                isAdminPortal
                  ? 'bg-coral-container text-on-coral-container'
                  : 'bg-primary-container text-on-primary-container'
              }`}
            >
              <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                {isAdminPortal ? 'shield_lock' : 'campaign'}
              </span>
              <span>{isAdminPortal ? 'Cổng Quản trị Hệ thống' : 'Cổng Ban tổ chức'}</span>
            </span>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `px-3.5 py-1.5 rounded-full font-label text-label-sm transition-colors ${
                    isActive
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'bg-surface-card/90 border border-outline text-on-surface-muted hover:text-on-surface'
                  }`
                }
              >
                Đăng nhập
              </NavLink>
              <NavLink
                to="/register"
                className={({ isActive }) =>
                  `px-3.5 py-1.5 rounded-full font-label text-label-sm transition-colors ${
                    isActive
                      ? 'bg-emerald-500 text-white shadow-sm'
                      : 'bg-surface-card/90 border border-outline text-on-surface-muted hover:text-on-surface'
                  }`
                }
              >
                Đăng ký
              </NavLink>
            </>
          )}

          <Link
            to="/"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-surface-card/90 border border-outline font-label text-label-sm text-on-surface hover:bg-surface-muted transition-colors"
          >
            <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
              home
            </span>
            <span className="hidden md:inline">Trang chủ</span>
          </Link>
        </nav>
      </header>

      {/* Main Auth Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center py-6 sm:py-10">
        <Outlet />
      </main>

      <footer className="relative z-10 text-center font-body text-body-md text-on-surface-muted py-3">
        © 2026 1Zone Events • Nền tảng Quản lý Sự kiện, Bán vé QR &amp; Trợ lý AI
      </footer>
    </div>
  );
};
