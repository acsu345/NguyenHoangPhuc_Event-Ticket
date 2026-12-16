import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EventItem } from '@/types/event.types';
import { eventService } from '@/services/eventService';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { formatDateOnly } from '@/utils/formatDate';
import { formatCurrencyNumeric } from '@/utils/formatCurrency';

export const ManageEventsPage: React.FC = () => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    eventService
      .getOrganizerEvents()
      .then(setEvents)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingSpinner label="Đang tải danh sách sự kiện..." />;
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface">
            Quản lý sự kiện
          </h1>
          <p className="font-body text-body-lg text-on-surface-muted">
            Tạo mới, chỉnh sửa thông tin và theo dõi tồn kho từng hạng vé của bạn.
          </p>
        </div>
        <Link
          to="/organizer/events/new"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover shrink-0"
        >
          <span className="material-symbols-outlined text-title-md">add</span>
          <span>Tạo sự kiện mới</span>
        </Link>
      </header>

      <div className="bg-surface-card border border-outline rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-muted border-b border-outline">
              <tr>
                <th className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">Sự kiện</th>
                <th className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">Danh mục</th>
                <th className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">Ngày</th>
                <th className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">Vé còn / Tổng</th>
                <th className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">Giá từ</th>
                <th className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline">
              {events.map((ev) => {
                const total = ev.ticketTypes.reduce((s, t) => s + t.totalQuantity, 0);
                const rem = ev.ticketTypes.reduce((s, t) => s + t.remainingQuantity, 0);
                const minPrice = ev.ticketTypes.length
                  ? Math.min(...ev.ticketTypes.map((t) => t.price))
                  : 0;

                return (
                  <tr key={ev.id} className="hover:bg-surface">
                    <td className="px-5 py-4">
                      <div className="flex flex-col">
                        <span className="font-title text-title-md text-on-surface">{ev.title}</span>
                        <span className="font-body text-label-sm text-on-surface-muted">
                          {ev.location}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                        {ev.categoryName}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-body text-body-md text-on-surface-muted tabular-nums">
                      {formatDateOnly(ev.startTime)}
                    </td>
                    <td className="px-5 py-4 font-mono text-mono-md text-on-surface tabular-nums">
                      {rem} / {total}
                    </td>
                    <td className="px-5 py-4 font-mono text-mono-md text-on-surface tabular-nums">
                      {formatCurrencyNumeric(minPrice)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Link
                          to={`/organizer/events/${ev.id}/edit`}
                          className="font-label text-label-md text-primary hover:underline"
                        >
                          Chỉnh sửa
                        </Link>
                        <Link
                          to="/organizer/checkin"
                          className="font-label text-label-md text-on-success-container hover:underline"
                        >
                          Check-in
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
