import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

export const LoginPage: React.FC = () => {
  const { login, loginAsDemo } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('attendee@bbticket.vn');
  const [password, setPassword] = useState('123456');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login({ email, password });
      if (user.role === 'ORGANIZER' || user.role === 'ADMIN') {
        setError(
          'Tài khoản này thuộc Ban tổ chức / Quản trị viên. Vui lòng đăng nhập qua Cổng Quản trị.'
        );
        return;
      }
      navigate('/');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Đăng nhập thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAttendeeDemo = () => {
    loginAsDemo('ATTENDEE');
    navigate('/');
  };

  return (
    <div className="w-full max-w-5xl bg-surface-card border border-outline rounded-2xl shadow-xl shadow-primary/5 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      {/* Left Bright Youthful Showcase Panel (5 cols) */}
      <aside className="lg:col-span-5 bg-gradient-to-br from-blue-600 via-sky-500 to-cyan-400 text-white p-7 sm:p-9 flex flex-col justify-between gap-8 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-white/15 blur-xl"
        />
        <div
          aria-hidden="true"
          className="absolute -left-10 -bottom-10 w-44 h-44 rounded-full bg-amber-300/25 blur-xl"
        />

        <div className="relative z-10 flex flex-col gap-4">
          <span className="inline-flex self-start items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm font-label text-label-sm">
            <span className="material-symbols-outlined text-label-md" aria-hidden="true">
              celebration
            </span>
            <span>Dành cho Người tham dự</span>
          </span>

          <h2 className="font-display text-headline-lg sm:text-[32px] leading-tight font-bold text-balance">
            Sẵn sàng cho mọi sự kiện đỉnh cao!
          </h2>
          <p className="font-body text-body-md text-white/90 leading-relaxed">
            Khám phá hàng trăm đêm nhạc Indie, Workshop sáng tạo, Hội nghị Công nghệ và nhận vé điện tử QR chỉ trong 1 chạm.
          </p>
        </div>

        {/* Floating Mini Digital Pass Preview */}
        <div className="relative z-10 bg-white/15 backdrop-blur-md border border-white/25 rounded-xl p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-300 text-slate-900 font-label text-[11px] font-bold">
              E-TICKET QR
            </span>
            <span className="font-mono text-label-sm text-white/90">Check-in 1,4 giây</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-lg bg-white text-primary flex items-center justify-center shrink-0 shadow-sm">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                qr_code_2
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-title text-title-md text-white truncate">
                Saigon Indie Acoustic Night
              </span>
              <span className="font-body text-label-sm text-white/85">
                Ví vé thông minh • Không lo thất lạc
              </span>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap gap-2 text-xs font-label">
          <span className="px-2.5 py-1 rounded-full bg-white/20">🎵 Âm nhạc</span>
          <span className="px-2.5 py-1 rounded-full bg-white/20">🎨 Workshop</span>
          <span className="px-2.5 py-1 rounded-full bg-white/20">💻 Công nghệ</span>
          <span className="px-2.5 py-1 rounded-full bg-white/20">🏃 Thể thao</span>
        </div>
      </aside>

      {/* Right Clean Form Panel (7 cols) */}
      <section className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center gap-6 bg-surface-card">
        <header className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
              <span className="w-2 h-2 rounded-full bg-primary" />
              <span>Cổng Người tham dự</span>
            </span>
            <Link
              to="/portal/login"
              className="inline-flex items-center gap-1 font-label text-label-sm text-coral-accent hover:underline"
            >
              <span>Ban tổ chức / Admin</span>
              <span className="material-symbols-outlined text-label-md">arrow_forward</span>
            </Link>
          </div>
          <h1 className="font-display text-headline-lg text-on-surface mt-1">
            Chào bạn trở lại!
          </h1>
          <p className="font-body text-body-md text-on-surface-muted">
            Đăng nhập để đặt vé sự kiện và quản lý mã QR trong mục <strong>Vé của tôi</strong>.
          </p>
        </header>

        {error && (
          <div className="p-3.5 rounded-lg bg-error-container text-on-error-container font-body text-body-md flex items-start gap-2.5">
            <span className="material-symbols-outlined text-title-md shrink-0">error</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="user-login-email" className="font-label text-label-md text-on-surface">
              Email cá nhân
            </label>
            <div className="relative">
              <span className="material-symbols-outlined text-title-md text-on-surface-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                mail
              </span>
              <input
                id="user-login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="attendee@bbticket.vn"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="user-login-pass" className="font-label text-label-md text-on-surface">
              Mật khẩu
            </label>
            <div className="relative">
              <span className="material-symbols-outlined text-title-md text-on-surface-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                lock
              </span>
              <input
                id="user-login-pass"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-11 py-2.5 rounded-lg bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-muted hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-title-md">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-1 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-gradient-to-r from-primary to-sky-500 text-on-primary font-label text-label-lg shadow-md shadow-primary/20 hover:opacity-95 disabled:opacity-60 transition-opacity"
          >
            <span>{submitting ? 'Đang đăng nhập...' : 'Đăng nhập ngay'}</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </form>

        {/* Quick Demo + Portal Switch */}
        <div className="flex flex-col gap-3 pt-2 border-t border-outline">
          <button
            type="button"
            onClick={handleAttendeeDemo}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary-container/70 border border-primary/20 text-on-primary-container font-label text-label-md hover:bg-primary-container transition-colors"
          >
            <span className="material-symbols-outlined text-title-md">bolt</span>
            <span>Dùng thử nhanh tài khoản Người tham dự</span>
          </button>

          <div className="flex flex-wrap items-center justify-between gap-2 text-body-md pt-1">
            <span className="text-on-surface-muted">
              Chưa có tài khoản?{' '}
              <Link to="/register" className="font-label text-primary hover:underline">
                Đăng ký miễn phí
              </Link>
            </span>

            <Link
              to="/portal/login"
              className="inline-flex items-center gap-1 font-label text-label-sm text-on-surface-muted hover:text-coral-accent"
            >
              <span className="material-symbols-outlined text-label-lg">admin_panel_settings</span>
              <span>Đăng nhập Ban tổ chức / Admin</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
