import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Role } from '@/types/auth.types';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<Exclude<Role, 'ADMIN'>>(
    searchParams.get('role') === 'ORGANIZER' ? 'ORGANIZER' : 'ATTENDEE'
  );
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (searchParams.get('role') === 'ORGANIZER') {
      setRole('ORGANIZER');
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await register({ fullName, email, phone, password, role });
      navigate(user.role === 'ORGANIZER' ? '/organizer/dashboard' : '/');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Đăng ký thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-5xl bg-surface-card border border-outline rounded-2xl shadow-xl shadow-emerald-500/5 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      {/* Left Bright Showcase Panel (5 cols) */}
      <aside className="lg:col-span-5 bg-gradient-to-br from-emerald-500 via-teal-500 to-sky-500 text-white p-7 sm:p-9 flex flex-col justify-between gap-8 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-white/15 blur-xl"
        />
        <div
          aria-hidden="true"
          className="absolute -left-10 -bottom-10 w-44 h-44 rounded-full bg-amber-300/20 blur-xl"
        />

        <div className="relative z-10 flex flex-col gap-4">
          <span className="inline-flex self-start items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm font-label text-label-sm">
            <span className="material-symbols-outlined text-label-md" aria-hidden="true">
              rocket_launch
            </span>
            <span>Gia nhập cộng đồng 1Zone</span>
          </span>

          <h2 className="font-display text-headline-lg sm:text-[32px] leading-tight font-bold text-balance">
            {role === 'ORGANIZER'
              ? 'Mở bán vé sự kiện chuyên nghiệp chỉ trong 3 phút'
              : 'Tài khoản 1 chạm cho mọi trải nghiệm sự kiện'}
          </h2>
          <p className="font-body text-body-md text-white/90 leading-relaxed">
            {role === 'ORGANIZER'
              ? 'Tùy biến nhiều hạng vé, kiểm soát cổng bằng Camera QR siêu tốc và tận dụng Trợ lý AI Gemini 2.5 Flash.'
              : 'Lưu trữ vé điện tử QR an toàn, săn vé Early Bird sớm nhất và chia sẻ đánh giá sau sự kiện.'}
          </p>
        </div>

        <div className="relative z-10 bg-white/15 backdrop-blur-md border border-white/25 rounded-xl p-4 flex flex-col gap-2.5">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-amber-200">verified</span>
            <span className="font-label text-label-md">Miễn phí khởi tạo tài khoản</span>
          </div>
          <p className="font-body text-label-sm text-white/90">
            Bảo mật JWT hiện đại • Hỗ trợ cả Người tham dự &amp; Ban tổ chức trên cùng nền tảng.
          </p>
        </div>
      </aside>

      {/* Right Registration Form (7 cols) */}
      <section className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center gap-5 bg-surface-card">
        <header className="flex flex-col gap-1.5">
          <span className="inline-flex self-start items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
            <span className="w-2 h-2 rounded-full bg-success" />
            <span>Tạo tài khoản mới</span>
          </span>
          <h1 className="font-display text-headline-lg text-on-surface">Đăng ký 1Zone</h1>
          <p className="font-body text-body-md text-on-surface-muted">
            Chọn vai trò phù hợp để bắt đầu hành trình của bạn.
          </p>
        </header>

        {error && (
          <div className="p-3.5 rounded-lg bg-error-container text-on-error-container font-body text-body-md flex items-start gap-2">
            <span className="material-symbols-outlined text-title-md shrink-0">error</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Vibrant Role Selector Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole('ATTENDEE')}
              className={`p-3.5 rounded-xl border text-left flex items-center gap-3 transition-all ${
                role === 'ATTENDEE'
                  ? 'border-2 border-primary bg-primary-container/60 text-on-primary-container shadow-sm'
                  : 'border-outline bg-surface text-on-surface hover:bg-surface-muted'
              }`}
            >
              <span
                className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                  role === 'ATTENDEE'
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-card border border-outline text-on-surface-muted'
                }`}
              >
                <span className="material-symbols-outlined text-title-lg">local_activity</span>
              </span>
              <div className="flex flex-col">
                <span className="font-label text-label-md">Người tham dự</span>
                <span className="font-body text-[12px] text-on-surface-muted">
                  Khám phá &amp; mua vé QR
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setRole('ORGANIZER')}
              className={`p-3.5 rounded-xl border text-left flex items-center gap-3 transition-all ${
                role === 'ORGANIZER'
                  ? 'border-2 border-emerald-500 bg-success-container text-on-success-container shadow-sm'
                  : 'border-outline bg-surface text-on-surface hover:bg-surface-muted'
              }`}
            >
              <span
                className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                  role === 'ORGANIZER'
                    ? 'bg-emerald-500 text-white'
                    : 'bg-surface-card border border-outline text-on-surface-muted'
                }`}
              >
                <span className="material-symbols-outlined text-title-lg">campaign</span>
              </span>
              <div className="flex flex-col">
                <span className="font-label text-label-md">Ban tổ chức</span>
                <span className="font-body text-[12px] text-on-surface-muted">
                  Tạo sự kiện &amp; AI Check-in
                </span>
              </div>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 flex flex-col gap-1.5">
              <label htmlFor="reg-name" className="font-label text-label-md text-on-surface">
                Họ và tên
              </label>
              <input
                id="reg-name"
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nguyễn Minh Anh"
                className="px-3.5 py-2.5 rounded-lg bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-email" className="font-label text-label-md text-on-surface">
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="minhanh@example.com"
                className="px-3.5 py-2.5 rounded-lg bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-phone" className="font-label text-label-md text-on-surface">
                Số điện thoại
              </label>
              <input
                id="reg-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0901234567"
                className="px-3.5 py-2.5 rounded-lg bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="reg-pass" className="font-label text-label-md text-on-surface">
              Mật khẩu
            </label>
            <div className="relative">
              <input
                id="reg-pass"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Tối thiểu 6 ký tự"
                className="w-full px-3.5 pr-11 py-2.5 rounded-lg bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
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
            className="mt-1 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-label text-label-lg shadow-md shadow-emerald-500/20 hover:opacity-95 disabled:opacity-60 transition-opacity"
          >
            <span>{submitting ? 'Đang tạo tài khoản...' : 'Đăng ký tài khoản'}</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-outline text-body-md">
          <span className="text-on-surface-muted">
            Đã có tài khoản?{' '}
            <Link to="/login" className="font-label text-primary hover:underline">
              Đăng nhập Người dùng
            </Link>
          </span>
          <Link to="/portal/login" className="font-label text-label-sm text-coral-accent hover:underline">
            Cổng Ban tổ chức / Admin →
          </Link>
        </div>
      </section>
    </div>
  );
};
