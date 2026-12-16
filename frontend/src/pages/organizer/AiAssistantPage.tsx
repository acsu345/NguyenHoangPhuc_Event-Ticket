import React, { useEffect, useState } from 'react';
import { EventItem } from '@/types/event.types';
import { eventService } from '@/services/eventService';
import { InvitationEmailComposer } from '@/components/ai/InvitationEmailComposer';
import { FeedbackSummaryReport } from '@/components/ai/FeedbackSummaryReport';

export const AiAssistantPage: React.FC = () => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<number>(2);

  useEffect(() => {
    eventService.getOrganizerEvents().then((list) => {
      setEvents(list);
      if (list[0] && !list.some((e) => e.id === 2)) {
        setSelectedEventId(list[0].id);
      }
    });
  }, []);

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface">
            Trợ lý AI (Gemini 2.5 Flash)
          </h1>
          <p className="font-body text-body-lg text-on-surface-muted">
            Soạn email mời cá nhân hóa theo tệp khách và tổng hợp phản hồi khảo sát sau sự kiện.
          </p>
        </div>

        <div className="flex flex-col gap-1 shrink-0">
          <label htmlFor="ai-event-select" className="font-label text-label-sm text-on-surface-muted">
            Sự kiện áp dụng
          </label>
          <select
            id="ai-event-select"
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(Number(e.target.value))}
            className="px-3.5 py-2 rounded-md bg-surface-card border border-outline font-label text-label-md text-on-surface"
          >
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.title}
              </option>
            ))}
          </select>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6">
          <InvitationEmailComposer eventId={selectedEventId} />
        </div>
        <div className="lg:col-span-6">
          <FeedbackSummaryReport eventId={selectedEventId} />
        </div>
      </div>
    </div>
  );
};
