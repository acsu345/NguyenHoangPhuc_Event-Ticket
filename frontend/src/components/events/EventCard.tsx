import React from 'react';
import { Link } from 'react-router-dom';
import { EventItem } from '@/types/event.types';
import { formatCurrency } from '@/utils/formatCurrency';
import { formatEventDateShort } from '@/utils/formatDate';

interface EventCardProps {
  event: EventItem;
}

export const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const prices = event.ticketTypes.map((t) => t.price);
  const minPrice = prices.length ? Math.min(...prices) : 0;
  const totalRemaining = event.ticketTypes.reduce((sum, t) => sum + t.remainingQuantity, 0);
  const hasVip = event.ticketTypes.some((t) => t.name.toLowerCase().includes('vip'));

  let badgeText = 'Còn vé';
  let badgeClass = 'bg-success-container text-on-success-container';

  if (totalRemaining <= 0) {
    badgeText = 'Hết vé';
    badgeClass = 'bg-error-container text-on-error-container';
  } else if (totalRemaining <= 40) {
    badgeText = 'Sắp hết vé';
    badgeClass = 'bg-coral-container text-on-coral-container';
  } else if (hasVip && minPrice >= 450000) {
    badgeText = 'Có vé VIP';
    badgeClass = 'bg-warning-container text-on-warning-container';
  }

  return (
    <Link
      to={`/events/${event.slug || event.id}`}
      className="group bg-surface-card text-on-surface-card border border-outline rounded-lg overflow-hidden shadow-sm hover:border-outline-strong transition-colors duration-state-change flex flex-col h-full"
    >
      <div className="aspect-video w-full bg-surface-muted overflow-hidden">
        <img
          src={event.bannerUrl}
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-surface-enter"
        />
      </div>
      <div className="p-5 flex flex-col gap-3 flex-1 justify-between">
        <header className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-primary">{event.categoryName}</span>
          <h3 className="font-title text-title-lg text-on-surface group-hover:text-primary transition-colors duration-state-change text-balance">
            {event.title}
          </h3>
          <p className="font-body text-body-md text-on-surface-muted tabular-nums">
            {formatEventDateShort(event.startTime)} • {event.location}
          </p>
        </header>
        <div className="pt-3 border-t border-outline flex items-center justify-between gap-2">
          <span
            className={`font-label text-label-lg tabular-nums ${
              minPrice === 0 ? 'text-on-success-container' : 'text-on-surface'
            }`}
          >
            {minPrice === 0 ? 'Miễn phí' : `Từ ${formatCurrency(minPrice)}`}
          </span>
          <span
            role="status"
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${badgeClass}`}
          >
            {badgeText}
          </span>
        </div>
      </div>
    </Link>
  );
};
