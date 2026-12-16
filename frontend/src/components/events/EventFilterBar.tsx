import React from 'react';
import { Category, EventFilterParams } from '@/types/event.types';

interface EventFilterBarProps {
  categories: Category[];
  filters: EventFilterParams;
  onChange: (next: EventFilterParams) => void;
  title?: string;
  showSearchInputs?: boolean;
}

export const EventFilterBar: React.FC<EventFilterBarProps> = ({
  categories,
  filters,
  onChange,
  title = 'Sự kiện sắp diễn ra',
  showSearchInputs = false,
}) => {
  const activeCat = filters.categorySlug || 'all';

  return (
    <section aria-label="Bộ lọc khám phá" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-headline text-headline-md text-on-surface">{title}</h2>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onChange({
                ...filters,
                timeRange: filters.timeRange === 'THIS_WEEKEND' ? 'ALL' : 'THIS_WEEKEND',
              })
            }
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border font-label text-label-md transition-colors duration-state-change ${
              filters.timeRange === 'THIS_WEEKEND'
                ? 'bg-primary-container border-primary text-on-primary-container'
                : 'bg-surface-card text-on-surface border-outline hover:bg-surface-muted'
            }`}
          >
            <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
              schedule
            </span>
            <span>Cuối tuần này</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onChange({
                ...filters,
                priceType:
                  filters.priceType === 'FREE'
                    ? 'PAID'
                    : filters.priceType === 'PAID'
                    ? 'ALL'
                    : 'FREE',
              })
            }
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border font-label text-label-md transition-colors duration-state-change ${
              filters.priceType && filters.priceType !== 'ALL'
                ? 'bg-primary-container border-primary text-on-primary-container'
                : 'bg-surface-card text-on-surface border-outline hover:bg-surface-muted'
            }`}
          >
            <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
              sell
            </span>
            <span>
              {filters.priceType === 'FREE'
                ? 'Chỉ miễn phí'
                : filters.priceType === 'PAID'
                ? 'Vé có phí'
                : 'Miễn phí & Có phí'}
            </span>
          </button>
        </div>
      </div>

      {showSearchInputs && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-surface-card border border-outline rounded-lg p-4 shadow-sm">
          <div className="relative sm:col-span-2">
            <span
              className="material-symbols-outlined text-title-md text-on-surface-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={filters.keyword || ''}
              onChange={(e) => onChange({ ...filters, keyword: e.target.value })}
              placeholder="Tìm tên sự kiện, nghệ sĩ, chủ đề..."
              className="w-full pl-9 pr-4 py-2 rounded-md bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>
          <select
            value={filters.location || 'ALL'}
            onChange={(e) => onChange({ ...filters, location: e.target.value })}
            aria-label="Lọc theo địa điểm"
            className="px-3.5 py-2 rounded-md bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          >
            <option value="ALL">Tất cả địa điểm</option>
            <option value="TP.HCM">TP. Hồ Chí Minh</option>
            <option value="Thủ Đức">TP. Thủ Đức</option>
            <option value="Hà Nội">Hà Nội</option>
          </select>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          aria-pressed={activeCat === 'all'}
          onClick={() => onChange({ ...filters, categorySlug: 'all' })}
          className={`inline-flex items-center px-4 py-2 rounded-full border font-label text-label-md transition-colors duration-state-change ${
            activeCat === 'all'
              ? 'bg-primary text-on-primary border-primary'
              : 'bg-surface-card text-on-surface border-outline hover:bg-surface-muted'
          }`}
        >
          Tất cả
        </button>
        {categories.map((cat) => {
          const isActive = activeCat === cat.slug;
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onChange({ ...filters, categorySlug: cat.slug })}
              className={`inline-flex items-center px-4 py-2 rounded-full border font-label text-label-md transition-colors duration-state-change ${
                isActive
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-card text-on-surface border-outline hover:bg-surface-muted'
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>
    </section>
  );
};
