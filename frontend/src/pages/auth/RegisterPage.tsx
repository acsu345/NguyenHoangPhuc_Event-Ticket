import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Role } from '@/types/auth.types';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Exclude<Role, 'ADMIN'>>('ATTENDEE');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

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
    <div className="w-full max-w-md bg-surface-card border border-outline rounded-xl p-6 sm:p-8 shadow-sm flex flex-col gap-6">
      <header className="flex flex-col gap-1.5">
        <span className="inline-flex self-start items-center px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
          Tạo tài khoản mới
        </span>
        <h1 className="font-display text-headline-lg text-on-surface">Đăng ký 1Zone</h1>
        <p className="font-body text-body-md text-on-surface-muted">
          Chọn vai trò Người tham dự để đặt vé hoặc Ban tổ chức để phát hành sự kiện.
        </p>
      </header>

      {error && (
        <div className="p-3.5 rounded-md bg-error-container text-on-error-container font-body text-body-md">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-2.5">
          {(['ATTENDEE', 'ORGANIZER'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`px-3 py-2.5 rounded-md border font-label text-label-md transition-colors duration-state-change ${
                role === r
                  ? 'border-primary bg-primary-container text-on-primary-container'
                  : 'border-outline bg-surface text-on-surface hover:bg-surface-muted'
              }`}
            >
              {r === 'ATTENDEE' ? 'Người tham dự' : 'Ban tổ chức'}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-1.5">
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
            className="px-3.5 py-2.5 rounded-md bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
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
            className="px-3.5 py-2.5 rounded-md bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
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
            className="px-3.5 py-2.5 rounded-md bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="reg-pass" className="font-label text-label-md text-on-surface">
            Mật khẩu
          </label>
          <input
            id="reg-pass"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Tối thiểu 6 ký tự"
            className="px-3.5 py-2.5 rounded-md bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-1 w-full inline-flex items-center justify-center px-5 py-3 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover disabled:opacity-60 transition-colors duration-state-change"
        >
          {submitting ? 'Đang tạo tài khoản...' : 'Đăng ký tài khoản'}
        </button>
      </form>

      <p className="text-center font-body text-body-md text-on-surface-muted">
        Đã có tài khoản?{' '}
        <Link to="/login" className="font-label text-primary hover:underline">
          Đăng nhập
        </Link>
      </p>
    </div>
  );
};
