import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-surface-card border-t border-outline mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="font-body text-body-md text-on-surface-muted">
          © 2026 1Zone Events • Nền tảng Quản lý Sự kiện, Bán vé QR &amp; Trợ lý AI
        </p>
        <div className="flex flex-wrap items-center gap-6">
          <Link to="/" className="font-label text-label-md text-on-surface-muted hover:text-on-surface">
            Khám phá
          </Link>
          <Link
            to="/my-tickets"
            className="font-label text-label-md text-on-surface-muted hover:text-on-surface"
          >
            Vé của tôi
          </Link>
          <Link
            to="/portal/login"
            className="font-label text-label-md text-on-surface-muted hover:text-primary"
          >
            Cổng Ban tổ chức / Admin
          </Link>
          <Link
            to="/organizer/dashboard"
            className="font-label text-label-md text-on-surface-muted hover:text-on-surface"
          >
            Ban tổ chức
          </Link>
          <Link
            to="/admin/dashboard"
            className="font-label text-label-md text-on-surface-muted hover:text-on-surface"
          >
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
};
