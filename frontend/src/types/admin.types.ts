import { EventItem, EventStatus } from './event.types';
import { User, UserStatus } from './auth.types';

export interface OrganizerDashboardStats {
  totalRevenue: number;
  revenueTrendPercent: number;
  ticketsSold: number;
  ticketsTotal: number;
  checkinRatePercent: number;
  avgCheckinSeconds: number;
}

export interface OrganizerEventRow {
  id: number;
  title: string;
  dateText: string;
  ticketsSold: number;
  ticketsTotal: number;
  revenue: number;
  statusLabel: string;
  statusTone: 'success' | 'coral' | 'warning';
}

export interface AdminOverviewStats {
  totalUsers: number;
  pendingEvents: number;
  approvedEvents: number;
  totalCategories: number;
}

export interface AdminEventModerationPayload {
  eventId: number;
  status: EventStatus;
}

export interface AdminUserStatusPayload {
  userId: number;
  status: UserStatus;
}

export type AdminEventItem = EventItem;
export type AdminUserItem = User;
