export type EventStatus = 'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  isActive: boolean;
}

export interface TicketType {
  id: number;
  eventId: number;
  name: string;
  description: string;
  price: number;
  totalQuantity: number;
  remainingQuantity: number;
  maxPerOrder: number;
  badgeText?: string;
}

export interface EventHighlight {
  value: string;
  label: string;
  tone?: 'default' | 'primary' | 'success';
}

export interface EventItem {
  id: number;
  organizerId: number;
  organizerName: string;
  organizerVerified?: boolean;
  organizerEventsCount?: number;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  title: string;
  slug: string;
  description: string;
  bannerUrl: string;
  location: string;
  address: string;
  startTime: string;
  endTime: string;
  status: EventStatus;
  isFeatured?: boolean;
  interestedCount?: number;
  highlights?: EventHighlight[];
  ticketTypes: TicketType[];
}

export interface EventFilterParams {
  keyword?: string;
  categorySlug?: string;
  location?: string;
  timeRange?: 'ALL' | 'THIS_WEEKEND' | 'THIS_MONTH';
  priceType?: 'ALL' | 'FREE' | 'PAID';
}
