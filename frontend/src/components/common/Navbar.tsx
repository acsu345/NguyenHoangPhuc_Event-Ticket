import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { DEFAULT_AVATAR_URL } from '@/utils/constants';

const NAV_CATEGORIES = [
  { label: 'Âm nhạc', slug: 'am-nhac' },
  { label: 'Workshop', slug: 'workshop' },
  { label: 'Công nghệ', slug: 'cong-nghe' },
  { label: 'Thể thao', slug: 'the-thao' },
  { label: 'Nghệ thuật', slug: 'nghe-thuat' },
];

export const Navbar: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [keyword, setKeyword] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const searchParams = new URLSearchParams(location.search);
  const activeCategory = searchParams.get('category') || '';

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = keyword.trim();
    navigate(q ? `/events?q=${encodeURIComponent(q)}` : '/events');
  };

  const isMyTickets = location.pathname.startsWith('/my-tickets');

  return (
    <header className="bg-surface-card border-b border-outline sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-6">
        {/* Brand & Search */}
        <div className="flex items-center gap-4 sm:gap-5 flex-1 max-w-xl">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <span className="w-9 h-9 rounded-md bg-primary text-on-primary flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                confirmation_number
              </span>
            </span>
            <span className="font-headline text-title-lg text-on-surface">1Zone</span>
          </Link>

          <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-xs hidden md:block">
            <span
              className="material-symbols-outlined text-title-md text-on-surface-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              aria-label="Tìm kiếm sự kiện"
              placeholder="Tìm sự kiện, nghệ sĩ, địa điểm..."
              className="w-full pl-9 pr-4 py-2 rounded-md bg-surface border border-outline font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </form>
        </div>

        {/* Category Navigation */}
        <nav aria-label="Danh mục sự kiện" className="hidden xl:flex items-center gap-1">
          {NAV_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.slug;
            return (
              <Link
                key={cat.slug}
                to={`/events?category=${cat.slug}`}
                className={`px-3 py-1.5 rounded-md font-label text-label-md transition-colors duration-state-change shrink-0 ${
                  isActive
                    ? 'text-primary bg-primary-container'
                    : 'text-on-surface-muted hover:text-on-surface hover:bg-surface-muted'
                }`}
              >
                {cat.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions & Account */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {isAuthenticated && (user?.role === 'ORGANIZER' || user?.role === 'ADMIN') && (
            <Link
              to={user.role === 'ADMIN' ? '/admin/dashboard' : '/organizer/dashboard'}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-coral-container text-on-coral-container font-label text-label-sm hover:opacity-90 transition-opacity duration-state-change shrink-0"
            >
              <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                space_dashboard
              </span>
              <span>{user.role === 'ADMIN' ? 'Admin' : 'Ban tổ chức'}</span>
            </Link>
          )}

          <NavLink
            to="/my-tickets"
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border font-label text-label-md transition-colors duration-state-change shrink-0 ${
              isMyTickets
                ? 'bg-primary-container border-primary text-on-primary-container'
                : 'bg-surface border-outline text-on-surface hover:bg-surface-muted'
            }`}
          >
            <span
              className={`material-symbols-outlined text-title-md ${
                isMyTickets ? 'text-on-primary-container' : 'text-primary'
              }`}
              aria-hidden="true"
            >
              qr_code_2
            </span>
            <span className="hidden sm:inline">Vé của tôi</span>
          </NavLink>

          {isAuthenticated && user ? (
            <Link
              to="/profile"
              className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-outline bg-surface-card hover:bg-surface-muted transition-colors duration-state-change shrink-0"
            >
              <img
                src={user.avatarUrl || DEFAULT_AVATAR_URL}
                alt={user.fullName}
                className="w-7 h-7 rounded-full object-cover"
              />
              <span className="font-label text-label-md text-on-surface hidden sm:inline max-w-[110px] truncate">
                {user.fullName.split(' ').slice(-2).join(' ')}
              </span>
            </Link>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors duration-state-change"
              >
                <span>Đăng nhập</span>
              </Link>
              <Link
                to="/register"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-surface border border-outline font-label text-label-md text-on-surface hover:bg-surface-muted transition-colors duration-state-change"
              >
                <span>Đăng ký</span>
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="xl:hidden w-9 h-9 rounded-md border border-outline bg-surface flex items-center justify-center text-on-surface hover:bg-surface-muted"
            aria-label="Mở menu danh mục"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-outline bg-surface-card px-4 py-4 flex flex-col gap-3">
          <form onSubmit={handleSearchSubmit} className="relative md:hidden">
            <span
              className="material-symbols-outlined text-title-md text-on-surface-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm sự kiện, nghệ sĩ, địa điểm..."
              className="w-full pl-9 pr-4 py-2 rounded-md bg-surface border border-outline font-body text-body-md text-on-surface"
            />
          </form>
          <div className="flex flex-wrap gap-2">
            {NAV_CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                to={`/events?category=${cat.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-1.5 rounded-full bg-surface border border-outline font-label text-label-sm text-on-surface hover:bg-primary-container hover:text-primary"
              >
                {cat.label}
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 pt-2 border-t border-outline">
            <Link
              to="/organizer/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-1.5 rounded-md bg-primary-container text-on-primary-container font-label text-label-sm"
            >
              Cổng Ban tổ chức &amp; AI
            </Link>
            <Link
              to="/organizer/checkin"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-1.5 rounded-md bg-success-container text-on-success-container font-label text-label-sm"
            >
              Trạm Quét QR Check-in
            </Link>
            <Link
              to="/admin/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-1.5 rounded-md bg-surface-muted text-on-surface font-label text-label-sm"
            >
              Quản trị Admin
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
