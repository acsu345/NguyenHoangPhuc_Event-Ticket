import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

type PortalRoleTab = 'ORGANIZER' | 'ADMIN';

export const PortalLoginPage: React.FC = () => {
  const { login, loginAsDemo } = useAuth();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState<PortalRoleTab>('ORGANIZER');
  const [email, setEmail] = useState('organizer@bbticket.vn');
  const [password, setPassword] = useState('123456');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleTabChange = (tab: PortalRoleTab) => {
    setSelectedRole(tab);
    setError('');
    setEmail(tab === 'ORGANIZER' ? 'organizer@bbticket.vn' : 'admin@bbticket.vn');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login({ email, password });
      if (user.role === 'ATTENDEE') {
        setError(
          'Tài khoản này thuộc Người tham dự. Vui lòng đăng nhập tại trang Người dùng (/login).'
        );
        return;
      }
      navigate(user.role === 'ADMIN' ? '/admin/dashboard' : '/organizer/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Đăng nhập thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoPortal = () => {
    loginAsDemo(selectedRole);
    navigate(selectedRole === 'ADMIN' ? '/admin/dashboard' : '/organizer/dashboard');
  };

  const isAdminTab = selectedRole === 'ADMIN';

  return (
    <div className="w-full max-w-5xl bg-surface-card border border-outline rounded-2xl shadow-xl shadow-rose-500/5 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      {/* Left Vibrant Management Showcase Panel (5 cols) */}
      <aside
        className={`lg:col-span-5 text-white p-7 sm:p-9 flex flex-col justify-between gap-8 relative overflow-hidden transition-colors duration-300 ${
          isAdminTab
            ? 'bg-gradient-to-br from-rose-500 via-pink-500 to-orange-400'
            : 'bg-gradient-to-br from-indigo-600 via-blue-600 to-violet-500'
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
              {isAdminTab ? 'shield_person' : 'campaign'}
            </span>
            <span>{isAdminTab ? 'Cổng Quản trị Hệ thống' : 'Cổng Ban tổ chức'}</span>
          </span>

          <h2 className="font-display text-headline-lg sm:text-[32px] leading-tight font-bold text-balance">
            {isAdminTab
              ? 'Kiểm duyệt & Vận hành toàn hệ thống 1Zone'
              : 'Tổ chức sự kiện thông minh cùng Trợ lý AI'}
          </h2>
          <p className="font-body text-body-md text-white/90 leading-relaxed">
            {isAdminTab
              ? 'Phê duyệt sự kiện công khai, quản lý danh mục và giám sát trạng thái tài khoản trên toàn nền tảng.'
              : 'Phát hành nhiều hạng vé linh hoạt, quét QR check-in thời gian thực và soạn email mời bằng Gemini AI.'}
          </p>
        </div>

        {/* Highlight Cards */}
        <ul className="relative z-10 flex flex-col gap-3">
          {(isAdminTab
            ? [
                { icon: 'fact_check', text: 'Kiểm duyệt sự kiện công khai nhanh chóng' },
                { icon: 'category', text: 'Quản lý danh mục Âm nhạc, Workshop, Công nghệ...' },
                { icon: 'manage_accounts', text: 'Kiểm soát phân quyền & trạng thái tài khoản' },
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

      {/* Right Portal Login Form (7 cols) */}
      <section className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center gap-6 bg-surface-card">
        <header className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label text-label-sm ${
                isAdminTab
                  ? 'bg-coral-container text-on-coral-container'
                  : 'bg-primary-container text-on-primary-container'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${isAdminTab ? 'bg-coral-accent' : 'bg-primary'}`}
              />
              <span>{isAdminTab ? 'ADMIN PORTAL' : 'ORGANIZER PORTAL'}</span>
            </span>

            <Link
              to="/login"
              className="inline-flex items-center gap-1 font-label text-label-sm text-primary hover:underline"
            >
              <span className="material-symbols-outlined text-label-md">arrow_back</span>
              <span>Đăng nhập Người dùng</span>
            </Link>
          </div>

          <h1 className="font-display text-headline-lg text-on-surface mt-1">
            Đăng nhập Quản trị &amp; Tổ chức
          </h1>
          <p className="font-body text-body-md text-on-surface-muted">
            Chọn vai trò quản lý phù hợp để truy cập bảng điều khiển chuyên biệt.
          </p>
        </header>

        {/* Role Switcher Tabs: Ban tổ chức vs Admin */}
        <div className="grid grid-cols-2 gap-2.5 p-1.5 rounded-xl bg-surface border border-outline">
          <button
            type="button"
            onClick={() => handleTabChange('ORGANIZER')}
            className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-label text-label-md transition-all ${
              !isAdminTab
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-on-surface-muted hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-title-md">campaign</span>
            <span>Ban tổ chức</span>
          </button>
          <button
            type="button"
            onClick={() => handleTabChange('ADMIN')}
            className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-label text-label-md transition-all ${
              isAdminTab
                ? 'bg-coral-accent text-white shadow-sm'
                : 'text-on-surface-muted hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-title-md">admin_panel_settings</span>
            <span>Quản trị viên (Admin)</span>
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-lg bg-error-container text-on-error-container font-body text-body-md flex items-start gap-2.5">
            <span className="material-symbols-outlined text-title-md shrink-0">error</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="portal-email" className="font-label text-label-md text-on-surface">
              Email {isAdminTab ? 'Quản trị viên' : 'Ban tổ chức'}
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
                placeholder={isAdminTab ? 'admin@bbticket.vn' : 'organizer@bbticket.vn'}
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
              isAdminTab
                ? 'bg-gradient-to-r from-rose-500 to-orange-500 shadow-rose-500/20'
                : 'bg-gradient-to-r from-indigo-600 to-blue-600 shadow-indigo-500/20'
            }`}
          >
            <span>
              {submitting
                ? 'Đang xác thực...'
                : isAdminTab
                ? 'Vào Cổng Admin'
                : 'Vào Cổng Ban tổ chức'}
            </span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              login
            </span>
          </button>
        </form>

        <div className="flex flex-col gap-3 pt-2 border-t border-outline">
          <button
            type="button"
            onClick={handleDemoPortal}
            className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border font-label text-label-md transition-colors ${
              isAdminTab
                ? 'bg-coral-container/70 border-coral-accent/20 text-on-coral-container hover:bg-coral-container'
                : 'bg-primary-container/70 border-primary/20 text-on-primary-container hover:bg-primary-container'
            }`}
          >
            <span className="material-symbols-outlined text-title-md">bolt</span>
            <span>
              {isAdminTab
                ? 'Truy cập nhanh Demo Admin'
                : 'Truy cập nhanh Demo Ban tổ chức'}
            </span>
          </button>

          <div className="flex flex-wrap items-center justify-between gap-2 text-body-md pt-1">
            <span className="text-on-surface-muted">
              Muốn đăng ký tài khoản Ban tổ chức?{' '}
              <Link to="/register?role=ORGANIZER" className="font-label text-primary hover:underline">
                Đăng ký ngay
              </Link>
            </span>
            <Link to="/login" className="font-label text-label-sm text-on-surface-muted hover:text-primary">
              Về cổng Người dùng →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
