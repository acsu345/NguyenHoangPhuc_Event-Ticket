import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { DEFAULT_AVATAR_URL } from '@/utils/constants';

interface DashboardLayoutProps {
  mode?: 'organizer' | 'admin';
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ mode = 'organizer' }) => {
  const { user, loginAsDemo } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const organizerLinks = [
    { to: '/organizer/dashboard', icon: 'dashboard', label: 'Tổng quan & AI' },
    { to: '/organizer/checkin', icon: 'qr_code_scanner', label: 'Trạm quét QR' },
    { to: '/organizer/events', icon: 'event', label: 'Quản lý sự kiện' },
    { to: '/organizer/ai', icon: 'mail', label: 'Khách mời & Email' },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', icon: 'admin_panel_settings', label: 'Tổng quan Admin' },
    { to: '/admin/events', icon: 'fact_check', label: 'Kiểm duyệt sự kiện' },
    { to: '/admin/categories', icon: 'category', label: 'Quản lý danh mục' },
    { to: '/admin/users', icon: 'group', label: 'Quản lý người dùng' },
  ];

  const links = mode === 'admin' ? adminLinks : organizerLinks;
  const isCheckinPage = location.pathname.includes('/checkin');
  const currentTitle =
    links.find((l) => location.pathname.startsWith(l.to))?.label ||
    (mode === 'admin' ? 'Quản trị hệ thống' : 'Tổng quan & Trợ lý AI');

  return (
    <div className="min-h-screen flex bg-surface text-on-surface">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-on-surface/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar (Stitch Portal Shell) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-surface-card border-r border-outline flex flex-col justify-between shrink-0 min-h-screen transition-transform duration-surface-enter lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 flex flex-col gap-8">
          <Link to="/" className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-md bg-primary text-on-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  confirmation_number
                </span>
              </span>
              <span className="font-headline text-title-lg text-on-surface">1Zone</span>
            </div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-coral-container text-on-coral-container font-label text-label-sm">
              {mode === 'admin' ? 'ADMIN' : 'ORGANIZER'}
            </span>
          </Link>

          <nav aria-label="Điều hướng Quản trị" className="flex flex-col gap-1.5">
            {links.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-md font-label text-label-md transition-colors duration-state-change ${
                    isActive
                      ? 'bg-primary-container text-on-primary-container'
                      : 'text-on-surface-muted hover:text-on-surface hover:bg-surface-muted'
                  }`
                }
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </NavLink>
            ))}

            <div className="pt-4 mt-2 border-t border-outline flex flex-col gap-1">
              <span className="px-3.5 pb-1 font-label text-label-sm text-on-surface-muted">
                Chuyển cổng nhanh
              </span>
              {mode === 'organizer' ? (
                <Link
                  to="/admin/dashboard"
                  onClick={() => {
                    loginAsDemo('ADMIN');
                    setSidebarOpen(false);
                  }}
                  className="flex items-center gap-3 px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface hover:bg-surface-muted font-label text-label-md"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    shield_person
                  </span>
                  <span>Cổng Admin</span>
                </Link>
              ) : (
                <Link
                  to="/organizer/dashboard"
                  onClick={() => {
                    loginAsDemo('ORGANIZER');
                    setSidebarOpen(false);
                  }}
                  className="flex items-center gap-3 px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface hover:bg-surface-muted font-label text-label-md"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    campaign
                  </span>
                  <span>Cổng Ban tổ chức</span>
                </Link>
              )}
            </div>
          </nav>
        </div>

        <div className="p-4 border-t border-outline flex flex-col gap-3">
          <div className="flex items-center gap-2.5 px-2">
            <img
              src={user?.avatarUrl || DEFAULT_AVATAR_URL}
              alt={user?.fullName || 'Quản trị viên'}
              className="w-8 h-8 rounded-full object-cover"
            />
            <div className="flex flex-col min-w-0">
              <span className="font-label text-label-md text-on-surface truncate">
                {user?.fullName || 'Minh Anh'}
              </span>
              <span className="font-label text-label-sm text-on-surface-muted">
                {mode === 'admin' ? 'Quản trị viên' : 'Ban tổ chức'}
              </span>
            </div>
          </div>
          <Link
            to="/portal/login"
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-primary-container text-on-primary-container font-label text-label-sm hover:opacity-90 transition-opacity duration-state-change"
          >
            <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
              login
            </span>
            <span>Đăng nhập Portal</span>
          </Link>
          <Link
            to="/"
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-surface border border-outline font-label text-label-sm text-on-surface hover:bg-surface-muted transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
              open_in_new
            </span>
            <span>Về trang Người dùng</span>
          </Link>
        </div>
      </aside>

      {/* Right Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-surface-card border-b border-outline px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-9 h-9 rounded-md border border-outline bg-surface flex items-center justify-center text-on-surface"
              aria-label="Mở menu quản trị"
            >
              <span className="material-symbols-outlined text-title-lg">menu</span>
            </button>
            <div className="flex items-center gap-2">
              <span className="font-label text-label-md text-on-surface-muted hidden sm:inline">
                {mode === 'admin' ? 'Cổng Admin' : 'Cổng Ban tổ chức'}
              </span>
              <span className="text-on-surface-muted hidden sm:inline">/</span>
              <span className="font-label text-label-md text-on-surface">{currentTitle}</span>
            </div>
          </div>

          {isCheckinPage ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
              <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
              <span>Cổng A • Đang hoạt động</span>
            </span>
          ) : (
            <Link
              to="/organizer/events/new"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors duration-state-change shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
              <span>Tạo sự kiện mới</span>
            </Link>
          )}
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 flex flex-col gap-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
