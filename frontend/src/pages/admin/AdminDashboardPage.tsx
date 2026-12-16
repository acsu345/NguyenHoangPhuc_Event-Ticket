import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '@/services/adminService';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export const AdminDashboardPage: React.FC = () => {
  const [counts, setCounts] = useState({
    users: 0,
    pendingEvents: 0,
    approvedEvents: 0,
    categories: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      adminService.getUsers(),
      adminService.getAllEvents(),
      adminService.getCategories(),
    ])
      .then(([users, events, categories]) => {
        setCounts({
          users: users.length,
          pendingEvents: events.filter((e) => e.status === 'PENDING').length,
          approvedEvents: events.filter((e) => e.status === 'APPROVED').length,
          categories: categories.length,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingSpinner label="Đang tải tổng quan Admin..." />;
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1.5">
        <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface">
          Quản trị Hệ thống 1Zone
        </h1>
        <p className="font-body text-body-lg text-on-surface-muted">
          Kiểm duyệt sự kiện công khai, quản lý danh mục và trạng thái tài khoản người dùng.
        </p>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Link
          to="/admin/events"
          className="bg-surface-card border border-outline rounded-xl p-5 shadow-sm hover:border-primary transition-colors flex flex-col gap-3"
        >
          <span className="w-10 h-10 rounded-md bg-warning-container text-on-warning-container flex items-center justify-center">
            <span className="material-symbols-outlined text-title-lg">pending_actions</span>
          </span>
          <div>
            <p className="font-label text-label-md text-on-surface-muted">Chờ kiểm duyệt</p>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {counts.pendingEvents}
            </p>
          </div>
        </Link>

        <Link
          to="/admin/events"
          className="bg-surface-card border border-outline rounded-xl p-5 shadow-sm hover:border-primary transition-colors flex flex-col gap-3"
        >
          <span className="w-10 h-10 rounded-md bg-success-container text-on-success-container flex items-center justify-center">
            <span className="material-symbols-outlined text-title-lg">verified</span>
          </span>
          <div>
            <p className="font-label text-label-md text-on-surface-muted">Sự kiện công khai</p>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {counts.approvedEvents}
            </p>
          </div>
        </Link>

        <Link
          to="/admin/categories"
          className="bg-surface-card border border-outline rounded-xl p-5 shadow-sm hover:border-primary transition-colors flex flex-col gap-3"
        >
          <span className="w-10 h-10 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center">
            <span className="material-symbols-outlined text-title-lg">category</span>
          </span>
          <div>
            <p className="font-label text-label-md text-on-surface-muted">Danh mục sự kiện</p>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {counts.categories}
            </p>
          </div>
        </Link>

        <Link
          to="/admin/users"
          className="bg-surface-card border border-outline rounded-xl p-5 shadow-sm hover:border-primary transition-colors flex flex-col gap-3"
        >
          <span className="w-10 h-10 rounded-md bg-coral-container text-on-coral-container flex items-center justify-center">
            <span className="material-symbols-outlined text-title-lg">group</span>
          </span>
          <div>
            <p className="font-label text-label-md text-on-surface-muted">Tài khoản hệ thống</p>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {counts.users}
            </p>
          </div>
        </Link>
      </section>
    </div>
  );
};
