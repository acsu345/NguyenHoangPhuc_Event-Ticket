import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Category, EventFilterParams, EventItem } from '@/types/event.types';
import { eventService } from '@/services/eventService';
import { EventFilterBar } from '@/components/events/EventFilterBar';
import { EventCard } from '@/components/events/EventCard';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { formatCurrencyNumeric } from '@/utils/formatCurrency';
import { formatDateOnly, formatTimeRange } from '@/utils/formatDate';

export const HomePage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [featured, setFeatured] = useState<EventItem | null>(null);
  const [filters, setFilters] = useState<EventFilterParams>({
    categorySlug: 'all',
    timeRange: 'ALL',
    priceType: 'ALL',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [cats, allEvents] = await Promise.all([
          eventService.getCategories(),
          eventService.getPublicEvents(),
        ]);
        if (!active) return;
        setCategories(cats);
        const heroEvent = allEvents.find((e) => e.isFeatured) || allEvents[0] || null;
        setFeatured(heroEvent);
        setEvents(allEvents);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const filtered = await eventService.getPublicEvents(filters);
      if (active) setEvents(filtered);
    })();
    return () => {
      active = false;
    };
  }, [filters]);

  if (loading) {
    return <LoadingSpinner label="Đang tải danh sách sự kiện..." />;
  }

  const featuredMinPrice = featured?.ticketTypes.length
    ? Math.min(...featured.ticketTypes.map((t) => t.price))
    : 0;

  return (
    <div className="flex flex-col gap-10">
      {/* Modern Bento Split Hero */}
      {featured && (
        <section aria-label="Sự kiện nổi bật" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Editorial Typography & Bento Tiles (6 cols) */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                role="status"
                className="inline-flex items-center px-3 py-1 rounded-full bg-coral-container text-on-coral-container font-label text-label-sm"
              >
                Nổi bật tuần này
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                {featured.categoryName}
              </span>
            </div>

            <div className="flex flex-col gap-3">
              <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface text-balance">
                {featured.title}
              </h1>
              <p className="font-body text-body-lg text-on-surface-muted text-pretty max-w-prose">
                {featured.description}
              </p>
            </div>

            {/* Bento Date & Venue Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-surface-card border border-outline rounded-lg p-4 flex items-center gap-3 shadow-sm">
                <span className="w-10 h-10 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    calendar_today
                  </span>
                </span>
                <div className="flex flex-col">
                  <span className="font-label text-label-sm text-on-surface-muted">
                    T7, {formatDateOnly(featured.startTime)}
                  </span>
                  <span className="font-title text-title-md text-on-surface tabular-nums">
                    {formatTimeRange(featured.startTime, featured.endTime)}
                  </span>
                </div>
              </div>

              <div className="bg-surface-card border border-outline rounded-lg p-4 flex items-center gap-3 shadow-sm">
                <span className="w-10 h-10 rounded-md bg-coral-container text-on-coral-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    location_on
                  </span>
                </span>
                <div className="flex flex-col">
                  <span className="font-label text-label-sm text-on-surface-muted">
                    {featured.location}
                  </span>
                  <span className="font-title text-title-md text-on-surface truncate">
                    {featured.address.split(',')[0]}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-6 pt-1">
              <Link
                to={`/events/${featured.slug || featured.id}`}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors duration-state-change"
              >
                <span>Đặt vé ngay</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-on-surface-muted">Giá vé từ</span>
                <span className="font-headline text-headline-md text-primary tabular-nums">
                  {formatCurrencyNumeric(featuredMinPrice)}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Framed Cover Visual & Quick Stats (6 cols) */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="bg-surface-card border border-outline rounded-xl p-2 shadow-sm">
              <div className="aspect-video w-full rounded-lg overflow-hidden bg-surface-muted">
                <img
                  src={featured.bannerUrl}
                  alt={featured.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {(
                featured.highlights || [
                  { value: '6', label: 'Ban nhạc Indie', tone: 'default' },
                  { value: '2.400+', label: 'Lượt quan tâm', tone: 'primary' },
                  { value: 'Còn 120', label: 'Vé mở bán', tone: 'success' },
                ]
              ).map((stat) => (
                <div
                  key={stat.label}
                  className="bg-surface-card border border-outline rounded-md p-3 text-center"
                >
                  <p
                    className={`font-headline text-title-lg tabular-nums ${
                      stat.tone === 'primary'
                        ? 'text-primary'
                        : stat.tone === 'success'
                        ? 'text-on-success-container'
                        : 'text-on-surface'
                    }`}
                  >
                    {stat.value}
                  </p>
                  <p className="font-label text-label-sm text-on-surface-muted">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Filter Chips Bar */}
      <EventFilterBar categories={categories} filters={filters} onChange={setFilters} />

      {/* 3-Column Event Card Grid */}
      {events.length === 0 ? (
        <div className="bg-surface-card border border-outline rounded-xl p-10 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-display-lg text-on-surface-muted">
            event_busy
          </span>
          <p className="font-title text-title-lg text-on-surface">Không tìm thấy sự kiện phù hợp</p>
          <p className="font-body text-body-md text-on-surface-muted">
            Hãy thử chọn danh mục khác hoặc xóa bộ lọc đang áp dụng.
          </p>
          <button
            type="button"
            onClick={() => setFilters({ categorySlug: 'all', timeRange: 'ALL', priceType: 'ALL' })}
            className="mt-1 px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover"
          >
            Xem tất cả sự kiện
          </button>
        </div>
      ) : (
        <section
          aria-label="Danh sách sự kiện"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch"
        >
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </section>
      )}
    </div>
  );
};
