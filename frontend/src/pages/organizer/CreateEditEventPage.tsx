import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Category, EventItem } from '@/types/event.types';
import { eventService } from '@/services/eventService';
import { EventForm } from '@/components/organizer/EventForm';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export const CreateEditEventPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [categories, setCategories] = useState<Category[]>([]);
  const [initialEvent, setInitialEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      eventService.getCategories(),
      id ? eventService.getEventById(id) : Promise.resolve(undefined),
    ])
      .then(([cats, ev]) => {
        setCategories(cats);
        setInitialEvent(ev || null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <LoadingSpinner label="Đang chuẩn bị biểu mẫu sự kiện..." />;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <Link
          to="/organizer/events"
          className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-muted hover:text-primary"
        >
          <span className="material-symbols-outlined text-title-md">arrow_back</span>
          <span>Danh sách sự kiện</span>
        </Link>
      </div>

      <header className="flex flex-col gap-1.5">
        <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface">
          {isEdit ? 'Chỉnh sửa sự kiện' : 'Tạo sự kiện mới'}
        </h1>
        <p className="font-body text-body-lg text-on-surface-muted">
          Điền thông tin cơ bản và thiết lập linh hoạt nhiều hạng vé (Early Bird, Standard, VIP...).
        </p>
      </header>

      <EventForm
        categories={categories}
        initialEvent={initialEvent}
        submitting={submitting}
        onSubmit={async (formData) => {
          setSubmitting(true);
          try {
            await eventService.saveOrganizerEvent({
              id: initialEvent?.id,
              ...formData,
              ticketTypes: formData.ticketTypes.map((t) => ({
                ...t,
                eventId: initialEvent?.id || 0,
              })),
            });
            navigate('/organizer/events');
          } finally {
            setSubmitting(false);
          }
        }}
      />
    </div>
  );
};
