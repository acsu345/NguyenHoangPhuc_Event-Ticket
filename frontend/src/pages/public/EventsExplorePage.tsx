import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Category, EventFilterParams, EventItem } from '@/types/event.types';
import { eventService } from '@/services/eventService';
import { EventFilterBar } from '@/components/events/EventFilterBar';
import { EventCard } from '@/components/events/EventCard';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useDebounce } from '@/hooks/useDebounce';

export const EventsExplorePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState<EventFilterParams>({
    keyword: searchParams.get('q') || '',
    categorySlug: searchParams.get('category') || 'all',
    location: 'ALL',
    timeRange: 'ALL',
    priceType: 'ALL',
  });

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      keyword: searchParams.get('q') ?? prev.keyword,
      categorySlug: searchParams.get('category') || 'all',
    }));
  }, [searchParams]);

  const debouncedKeyword = useDebounce(filters.keyword, 250);

  useEffect(() => {
    eventService.getCategories().then(setCategories);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    eventService
      .getPublicEvents({ ...filters, keyword: debouncedKeyword })
      .then((res) => {
        if (active) setEvents(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [debouncedKeyword, filters.categorySlug, filters.location, filters.timeRange, filters.priceType]);

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1.5">
        <span className="inline-flex self-start items-center px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
          Khám phá sự kiện
        </span>
        <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface">
          Tìm kiếm &amp; Lọc sự kiện
        </h1>
        <p className="font-body text-body-lg text-on-surface-muted">
          Khám phá hàng trăm sự kiện Âm nhạc, Workshop, Công nghệ, Thể thao và Nghệ thuật gần bạn.
        </p>
      </header>

      <EventFilterBar
        categories={categories}
        filters={filters}
        onChange={setFilters}
        title={`${events.length} sự kiện phù hợp`}
        showSearchInputs
      />

      {loading ? (
        <LoadingSpinner />
      ) : events.length === 0 ? (
        <div className="bg-surface-card border border-outline rounded-xl p-10 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-display-lg text-on-surface-muted">
            search_off
          </span>
          <p className="font-title text-title-lg text-on-surface">Không có sự kiện nào khớp từ khóa</p>
          <button
            type="button"
            onClick={() =>
              setFilters({
                keyword: '',
                categorySlug: 'all',
                location: 'ALL',
                timeRange: 'ALL',
                priceType: 'ALL',
              })
            }
            className="px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover"
          >
            Đặt lại bộ lọc
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {events.map((ev) => (
            <EventCard key={ev.id} event={ev} />
          ))}
        </section>
      )}
    </div>
  );
};
