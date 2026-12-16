import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/services/authService';
import { DEFAULT_AVATAR_URL } from '@/utils/constants';
import { Role } from '@/types/auth.types';

export const ProfilePage: React.FC = () => {
  const { user, updateUserState, loginAsDemo, logout } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [savedNotice, setSavedNotice] = useState('');

  if (!user) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated = await authService.updateProfile({ fullName, phone });
    updateUserState(updated);
    setSavedNotice('Đã cập nhật thông tin hồ sơ thành công.');
    setTimeout(() => setSavedNotice(''), 3000);
  };

  const handleSwitchDemoRole = (role: Role) => {
    loginAsDemo(role);
    if (role === 'ORGANIZER') navigate('/organizer/dashboard');
    else if (role === 'ADMIN') navigate('/admin/dashboard');
  };

  return (
    <div className="max-w-3xl w-full mx-auto flex flex-col gap-8">
      <header className="flex flex-col gap-1.5">
        <span className="inline-flex self-start items-center px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
          Tài khoản cá nhân
        </span>
        <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface">
          Hồ sơ của tôi
        </h1>
      </header>

      <div className="bg-surface-card border border-outline rounded-xl p-6 shadow-sm flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-outline">
          <div className="flex items-center gap-4">
            <img
              src={user.avatarUrl || DEFAULT_AVATAR_URL}
              alt={user.fullName}
              className="w-16 h-16 rounded-full object-cover border border-outline"
            />
            <div className="flex flex-col">
              <h2 className="font-headline text-headline-md text-on-surface">{user.fullName}</h2>
              <p className="font-body text-body-md text-on-surface-muted">{user.email}</p>
              <span className="mt-1 inline-flex self-start px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                Vai trò: {user.role}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-error-container text-on-error-container font-label text-label-md hover:opacity-90"
          >
            <span className="material-symbols-outlined text-title-md">logout</span>
            <span>Đăng xuất</span>
          </button>
        </div>

        {savedNotice && (
          <div className="p-3.5 rounded-md bg-success-container text-on-success-container font-body text-body-md">
            {savedNotice}
          </div>
        )}

        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="prof-name" className="font-label text-label-md text-on-surface">
              Họ và tên
            </label>
            <input
              id="prof-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="px-3.5 py-2.5 rounded-md bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="prof-phone" className="font-label text-label-md text-on-surface">
              Số điện thoại
            </label>
            <input
              id="prof-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="px-3.5 py-2.5 rounded-md bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
            />
          </div>

          <div className="sm:col-span-2 flex justify-end pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors duration-state-change"
            >
              Lưu thay đổi
            </button>
          </div>
        </form>
      </div>

      {/* Role Demo Switcher */}
      <section className="bg-surface-card border border-outline rounded-xl p-6 shadow-sm flex flex-col gap-3">
        <h3 className="font-title text-title-lg text-on-surface">Chuyển nhanh vai trò trải nghiệm</h3>
        <p className="font-body text-body-md text-on-surface-muted">
          Dùng để kiểm thử nhanh các phân hệ Người tham dự, Ban tổ chức (Quét QR &amp; Trợ lý AI) và Admin.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          {(['ATTENDEE', 'ORGANIZER', 'ADMIN'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => handleSwitchDemoRole(r)}
              className={`px-4 py-2 rounded-md border font-label text-label-md ${
                user.role === r
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface border-outline text-on-surface hover:bg-surface-muted'
              }`}
            >
              {r === 'ATTENDEE' ? 'Người tham dự' : r === 'ORGANIZER' ? 'Ban tổ chức' : 'Admin'}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
