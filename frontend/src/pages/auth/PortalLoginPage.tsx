import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

interface PortalLoginPageProps {
  mode: 'ORGANIZER' | 'ADMIN';
}

export const PortalLoginPage: React.FC<PortalLoginPageProps> = ({ mode }) => {
  const { login, logout } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isAdmin = mode === 'ADMIN';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login({ email, password });
      if (isAdmin && user.role !== 'ADMIN') {
        logout();
        setError('Tài khoản không có quyền Quản trị viên Hệ thống.');
        return;
      }
      if (!isAdmin && user.role !== 'ORGANIZER') {
        logout();
        setError('Tài khoản không thuộc quyền Ban tổ chức.');
        return;
      }
      navigate(isAdmin ? '/admin/dashboard' : '/organizer/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Xác thực thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-5xl bg-surface-card border border-outline rounded-2xl shadow-xl shadow-slate-900/5 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      {/* Left Portal Showcase Panel (5 cols) */}
      <aside
        className={`lg:col-span-5 text-white p-7 sm:p-9 flex flex-col justify-between gap-8 relative overflow-hidden ${
          isAdmin
            ? 'bg-gradient-to-br from-rose-600 via-rose-500 to-orange-500'
            : 'bg-gradient-to-br from-indigo-600 via-blue-600 to-sky-500'
        }`}
      >
        <div
          aria-hidden="true"
          className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-white/15 blur-xl"
        />
        <div
          aria-hidden="true"
          className="absolute -left-10 -bottom-10 w-44 h-44 rounded-full bg-white/15 blur-xl"
        />

        <div className="relative z-10 flex flex-col gap-4">
          <span className="inline-flex self-start items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm font-label text-label-sm">
            <span className="material-symbols-outlined text-label-md" aria-hidden="true">
              {isAdmin ? 'shield_lock' : 'campaign'}
            </span>
            <span>{isAdmin ? 'Khu vực Quản trị Hệ thống' : 'Cổng Ban tổ chức'}</span>
          </span>

          <h2 className="font-display text-headline-lg sm:text-[32px] leading-tight font-bold text-balance">
            {isAdmin
              ? 'Kiểm duyệt & Giám sát an toàn hệ thống'
              : 'Quản lý sự kiện, vé QR & Trợ lý AI'}
          </h2>
          <p className="font-body text-body-md text-white/90 leading-relaxed">
            {isAdmin
              ? 'Trang truy cập nội bộ dành riêng cho Quản trị viên. Mọi thao tác phê duyệt sự kiện và quản lý tài khoản đều yêu cầu xác thực JWT hợp lệ.'
              : 'Quản trị hạng vé linh hoạt, quét QR check-in thời gian thực và tổng hợp khảo sát sự kiện bằng Gemini AI.'}
          </p>
        </div>

        <ul className="relative z-10 flex flex-col gap-3">
          {(isAdmin
            ? [
                { icon: 'fact_check', text: 'Kiểm duyệt sự kiện công khai theo quy trình' },
                { icon: 'category', text: 'Quản lý danh mục & hiển thị trang chủ' },
                { icon: 'manage_accounts', text: 'Giám sát phân quyền & khóa/mở tài khoản' },
              ]
            : [
                { icon: 'qr_code_scanner', text: 'Trạm quét QR Camera chống quét trùng lặp' },
                { icon: 'auto_awesome', text: 'Gemini AI soạn Email & tóm tắt khảo sát' },
                { icon: 'monitoring', text: 'Dashboard doanh thu & tỷ lệ check-in thực tế' },
              ]
          ).map((item) => (
            <li
              key={item.text}
              className="flex items-center gap-3 bg-white/15 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-2.5"
            >
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                {item.icon}
              </span>
              <span className="font-label text-label-md">{item.text}</span>
            </li>
          ))}
        </ul>
      </aside>

      {/* Right Isolated Login Form (7 cols) */}
      <section className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center gap-6 bg-surface-card">
        <header className="flex flex-col gap-2">
          <span
            className={`inline-flex self-start items-center gap-1.5 px-3 py-1 rounded-full font-label text-label-sm ${
              isAdmin
                ? 'bg-coral-container text-on-coral-container'
                : 'bg-primary-container text-on-primary-container'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${isAdmin ? 'bg-coral-accent' : 'bg-primary'}`} />
            <span>{isAdmin ? 'ADMIN ONLY • RESTRICTED' : 'ORGANIZER PORTAL'}</span>
          </span>

          <h1 className="font-display text-headline-lg text-on-surface mt-1">
            {isAdmin ? 'Đăng nhập Quản trị viên' : 'Đăng nhập Ban tổ chức'}
          </h1>
          <p className="font-body text-body-md text-on-surface-muted">
            {isAdmin
              ? 'Vui lòng nhập thông tin xác thực tài khoản Quản trị viên được cấp.'
              : 'Nhập tài khoản Ban tổ chức của bạn để quản lý sự kiện và check-in.'}
          </p>
        </header>

        {error && (
          <div className="p-3.5 rounded-lg bg-error-container text-on-error-container font-body text-body-md flex items-start gap-2.5">
            <span className="material-symbols-outlined text-title-md shrink-0">error</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} autoComplete="off" className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="portal-email" className="font-label text-label-md text-on-surface">
              Email {isAdmin ? 'Quản trị viên' : 'Ban tổ chức'}
            </label>
            <div className="relative">
              <span className="material-symbols-outlined text-title-md text-on-surface-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                badge
              </span>
              <input
                id="portal-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Nhập email tài khoản..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="portal-pass" className="font-label text-label-md text-on-surface">
              Mật khẩu
            </label>
            <div className="relative">
              <span className="material-symbols-outlined text-title-md text-on-surface-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                lock
              </span>
              <input
                id="portal-pass"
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
            className={`mt-1 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-white font-label text-label-lg shadow-md hover:opacity-95 disabled:opacity-60 transition-opacity ${
              isAdmin
                ? 'bg-gradient-to-r from-rose-600 to-orange-500 shadow-rose-500/20'
                : 'bg-gradient-to-r from-indigo-600 to-blue-600 shadow-indigo-500/20'
            }`}
          >
            <span>
              {submitting
                ? 'Đang xác thực...'
                : isAdmin
                ? 'Xác thực vào Cổng Admin'
                : 'Đăng nhập Ban tổ chức'}
            </span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              login
            </span>
          </button>
        </form>

        {!isAdmin && (
          <div className="pt-2 border-t border-outline flex items-center justify-between gap-2 text-body-md">
            <span className="text-on-surface-muted">
              Chưa có tài khoản Ban tổ chức?{' '}
              <Link to="/register?role=ORGANIZER" className="font-label text-primary hover:underline">
                Đăng ký đối tác
              </Link>
            </span>
          </div>
        )}
      </section>
    </div>
  );
};
