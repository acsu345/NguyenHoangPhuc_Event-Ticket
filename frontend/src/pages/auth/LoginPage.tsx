import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Role } from '@/types/auth.types';

export const LoginPage: React.FC = () => {
  const { login, loginAsDemo } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('attendee@bbticket.vn');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigateByRole = (role: Role) => {
    if (role === 'ADMIN') navigate('/admin/dashboard');
    else if (role === 'ORGANIZER') navigate('/organizer/dashboard');
    else navigate('/');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login({ email, password });
      navigateByRole(user.role);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Đăng nhập thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoSwitch = (role: Role) => {
    loginAsDemo(role);
    navigateByRole(role);
  };

  return (
    <div className="w-full max-w-md bg-surface-card border border-outline rounded-xl p-6 sm:p-8 shadow-sm flex flex-col gap-6">
      <header className="flex flex-col gap-1.5">
        <span className="inline-flex self-start items-center px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
          1Zone Account
        </span>
        <h1 className="font-display text-headline-lg text-on-surface">Đăng nhập</h1>
        <p className="font-body text-body-md text-on-surface-muted">
          Truy cập ví vé điện tử QR, quản lý sự kiện hoặc trợ lý AI.
        </p>
      </header>

      {error && (
        <div className="p-3.5 rounded-md bg-error-container text-on-error-container font-body text-body-md">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="login-email" className="font-label text-label-md text-on-surface">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@bbticket.vn"
            className="px-3.5 py-2.5 rounded-md bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="login-password" className="font-label text-label-md text-on-surface">
            Mật khẩu
          </label>
          <input
            id="login-password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="px-3.5 py-2.5 rounded-md bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-1 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover disabled:opacity-60 transition-colors duration-state-change"
        >
          <span>{submitting ? 'Đang xử lý...' : 'Đăng nhập'}</span>
        </button>
      </form>

      <div className="border-t border-outline pt-4 flex flex-col gap-2.5">
        <span className="font-label text-label-sm text-on-surface-muted text-center">
          Đăng nhập nhanh theo vai trò Demo
        </span>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => handleDemoSwitch('ATTENDEE')}
            className="px-2.5 py-2 rounded-md bg-surface border border-outline font-label text-label-sm text-on-surface hover:bg-surface-muted"
          >
            Người tham dự
          </button>
          <button
            type="button"
            onClick={() => handleDemoSwitch('ORGANIZER')}
            className="px-2.5 py-2 rounded-md bg-primary-container border border-primary/20 font-label text-label-sm text-on-primary-container hover:opacity-90"
          >
            Ban tổ chức
          </button>
          <button
            type="button"
            onClick={() => handleDemoSwitch('ADMIN')}
            className="px-2.5 py-2 rounded-md bg-coral-container border border-coral-accent/20 font-label text-label-sm text-on-coral-container hover:opacity-90"
          >
            Admin
          </button>
        </div>
      </div>

      <p className="text-center font-body text-body-md text-on-surface-muted">
        Chưa có tài khoản?{' '}
        <Link to="/register" className="font-label text-primary hover:underline">
          Đăng ký ngay
        </Link>
      </p>
    </div>
  );
};
