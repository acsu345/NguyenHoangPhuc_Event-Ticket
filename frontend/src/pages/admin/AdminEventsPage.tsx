import React, { useEffect, useState } from 'react';
import { EventItem, EventStatus } from '@/types/event.types';
import { adminService } from '@/services/adminService';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { formatDateOnly } from '@/utils/formatDate';

export const AdminEventsPage: React.FC = () => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getAllEvents()
      .then(setEvents)
      .finally(() => setLoading(false));
  }, []);

  const handleModerate = async (eventId: number, status: EventStatus) => {
    const updated = await adminService.moderateEvent(eventId, status);
    setEvents((prev) => prev.map((e) => (e.id === eventId ? updated : e)));
  };

  if (loading) {
    return <LoadingSpinner label="Đang tải danh sách kiểm duyệt..." />;
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1.5">
        <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface">
          Kiểm duyệt sự kiện công khai
        </h1>
        <p className="font-body text-body-lg text-on-surface-muted">
          Phê duyệt hoặc từ chối sự kiện trước khi hiển thị cho người tham dự.
        </p>
      </header>

      <div className="bg-surface-card border border-outline rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-muted border-b border-outline">
              <tr>
                <th className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">Sự kiện</th>
                <th className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">Ban tổ chức</th>
                <th className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">Ngày</th>
                <th className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">Trạng thái</th>
                <th className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">Kiểm duyệt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline">
              {events.map((ev) => (
                <tr key={ev.id} className="hover:bg-surface">
                  <td className="px-5 py-4">
                    <div className="flex flex-col">
                      <span className="font-title text-title-md text-on-surface">{ev.title}</span>
                      <span className="font-body text-label-sm text-on-surface-muted">
                        {ev.categoryName} • {ev.location}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-4 font-body text-body-md text-on-surface-muted">
                    {ev.organizerName}
                  </td>
                  <td className="px-5 py-4 font-body text-body-md text-on-surface-muted tabular-nums">
                    {formatDateOnly(ev.startTime)}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                        ev.status === 'APPROVED'
                          ? 'bg-success-container text-on-success-container'
                          : ev.status === 'PENDING'
                          ? 'bg-warning-container text-on-warning-container'
                          : 'bg-error-container text-on-error-container'
                      }`}
                    >
                      {ev.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleModerate(ev.id, 'APPROVED')}
                        className="px-3 py-1 rounded-md bg-success-container text-on-success-container font-label text-label-sm hover:opacity-90"
                      >
                        Duyệt
                      </button>
                      <button
                        type="button"
                        onClick={() => handleModerate(ev.id, 'REJECTED')}
                        className="px-3 py-1 rounded-md bg-error-container text-on-error-container font-label text-label-sm hover:opacity-90"
                      >
                        Từ chối
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
