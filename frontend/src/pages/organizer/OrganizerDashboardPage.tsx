import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { OrganizerDashboardStats, OrganizerEventRow } from '@/types/admin.types';
import { adminService } from '@/services/adminService';
import { RevenueStatsCards } from '@/components/organizer/RevenueStatsCards';
import { InvitationEmailComposer } from '@/components/ai/InvitationEmailComposer';
import { FeedbackSummaryReport } from '@/components/ai/FeedbackSummaryReport';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { formatCurrencyNumeric } from '@/utils/formatCurrency';

export const OrganizerDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<OrganizerDashboardStats | null>(null);
  const [rows, setRows] = useState<OrganizerEventRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getOrganizerDashboard()
      .then((res) => {
        setStats(res.stats);
        setRows(res.rows);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading || !stats) {
    return <LoadingSpinner label="Đang tải dữ liệu Ban tổ chức..." />;
  }

  return (
    <div className="flex flex-col gap-10">
      {/* Page Header */}
      <header className="flex flex-col gap-1.5">
        <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface">
          Tổng quan &amp; Trợ lý AI
        </h1>
        <p className="font-body text-body-lg text-on-surface-muted">
          Theo dõi doanh thu, tỷ lệ check-in QR và sử dụng AI để soạn email mời hoặc tóm tắt khảo sát.
        </p>
      </header>

      {/* Bento KPI Cards Row (3 columns) */}
      <RevenueStatsCards stats={stats} />

      {/* Minimal Event Management Table */}
      <section aria-label="Bảng quản lý sự kiện" className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-on-surface">Sự kiện đang quản lý</h2>
          <Link
            to="/organizer/events"
            className="font-label text-label-md text-primary hover:underline"
          >
            Xem tất cả →
          </Link>
        </div>

        <div className="bg-surface-card border border-outline rounded-lg overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-muted border-b border-outline">
                <tr>
                  <th scope="col" className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">
                    Sự kiện
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">
                    Ngày diễn ra
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">
                    Vé đã bán
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">
                    Doanh thu
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">
                    Trạng thái
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline">
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-surface transition-colors duration-state-change"
                  >
                    <td className="px-5 py-4 font-title text-title-md text-on-surface">
                      <Link to={`/organizer/events/${row.id}/edit`} className="hover:text-primary">
                        {row.title}
                      </Link>
                    </td>
                    <td className="px-5 py-4 font-body text-body-md text-on-surface-muted tabular-nums">
                      {row.dateText}
                    </td>
                    <td className="px-5 py-4 font-mono text-mono-md text-on-surface tabular-nums">
                      {row.ticketsSold} / {row.ticketsTotal}
                    </td>
                    <td className="px-5 py-4 font-mono text-mono-md text-on-surface tabular-nums">
                      {formatCurrencyNumeric(row.revenue)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                          row.statusTone === 'coral'
                            ? 'bg-coral-container text-on-coral-container'
                            : row.statusTone === 'warning'
                            ? 'bg-warning-container text-on-warning-container'
                            : 'bg-success-container text-on-success-container'
                        }`}
                      >
                        {row.statusLabel}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* AI Assistant Workspace (2 Columns) */}
      <section aria-label="Trợ lý AI Ban tổ chức" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6">
          <InvitationEmailComposer />
        </div>
        <div className="lg:col-span-6">
          <FeedbackSummaryReport />
        </div>
      </section>
    </div>
  );
};
