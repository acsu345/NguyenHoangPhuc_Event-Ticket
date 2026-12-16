import React from 'react';
import { OrganizerDashboardStats } from '@/types/admin.types';
import { formatCurrencyNumeric } from '@/utils/formatCurrency';

interface RevenueStatsCardsProps {
  stats: OrganizerDashboardStats;
}

export const RevenueStatsCards: React.FC<RevenueStatsCardsProps> = ({ stats }) => {
  return (
    <section aria-label="Chỉ số tổng quan" className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* KPI 1: Doanh thu */}
      <article className="bg-surface-card text-on-surface-card border border-outline rounded-xl p-6 shadow-sm flex flex-col gap-4">
        <header className="flex items-center justify-between gap-2">
          <span className="w-10 h-10 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              payments
            </span>
          </span>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
            +{stats.revenueTrendPercent}%
          </span>
        </header>
        <div className="flex flex-col gap-1">
          <h2 className="font-label text-label-md text-on-surface-muted">Tổng doanh thu</h2>
          <p className="font-headline text-headline-lg text-on-surface tabular-nums">
            {formatCurrencyNumeric(stats.totalRevenue)}
          </p>
        </div>
      </article>

      {/* KPI 2: Vé đã bán */}
      <article className="bg-surface-card text-on-surface-card border border-outline rounded-xl p-6 shadow-sm flex flex-col gap-4">
        <header className="flex items-center justify-between gap-2">
          <span className="w-10 h-10 rounded-md bg-coral-container text-on-coral-container flex items-center justify-center">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              confirmation_number
            </span>
          </span>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-surface-muted text-on-surface-muted font-label text-label-sm tabular-nums">
            {((stats.ticketsSold / Math.max(1, stats.ticketsTotal)) * 100).toFixed(1)}% mục tiêu
          </span>
        </header>
        <div className="flex flex-col gap-1">
          <h2 className="font-label text-label-md text-on-surface-muted">Vé đã bán</h2>
          <p className="font-headline text-headline-lg text-on-surface tabular-nums">
            {stats.ticketsSold.toLocaleString('vi-VN')} / {stats.ticketsTotal.toLocaleString('vi-VN')}
          </p>
        </div>
      </article>

      {/* KPI 3: Tỷ lệ check-in */}
      <article className="bg-surface-card text-on-surface-card border border-outline rounded-xl p-6 shadow-sm flex flex-col gap-4">
        <header className="flex items-center justify-between gap-2">
          <span className="w-10 h-10 rounded-md bg-success-container text-on-success-container flex items-center justify-center">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              qr_code_scanner
            </span>
          </span>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums">
            {String(stats.avgCheckinSeconds).replace('.', ',')} giây / lượt
          </span>
        </header>
        <div className="flex flex-col gap-1">
          <h2 className="font-label text-label-md text-on-surface-muted">Tỷ lệ check-in QR</h2>
          <p className="font-headline text-headline-lg text-on-surface tabular-nums">
            {String(stats.checkinRatePercent).replace('.', ',')}%
          </p>
        </div>
      </article>
    </section>
  );
};
