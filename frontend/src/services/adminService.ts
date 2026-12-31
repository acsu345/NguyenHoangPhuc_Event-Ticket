import axiosClient from './axiosClient';
import { ApiResponse, User, UserStatus } from '@/types/auth.types';
import { Category, EventItem, EventStatus } from '@/types/event.types';
import { OrganizerDashboardStats, OrganizerEventRow } from '@/types/admin.types';
import { MOCK_CATEGORIES, MOCK_EVENTS, MOCK_USERS } from '@/data/mockData';
import { STORAGE_KEYS } from '@/utils/constants';

export const adminService = {
  async getOrganizerDashboard(): Promise<{
    stats: OrganizerDashboardStats;
    rows: OrganizerEventRow[];
  }> {
    try {
      const { data } = await axiosClient.get<
        ApiResponse<{ stats: OrganizerDashboardStats; rows: OrganizerEventRow[] }>
      >('/organizer/dashboard');
      return data.data;
    } catch {
      return {
        stats: {
          totalRevenue: 248500000,
          revenueTrendPercent: 14.2,
          ticketsSold: 1284,
          ticketsTotal: 1500,
          checkinRatePercent: 88.4,
          avgCheckinSeconds: 1.4,
        },
        rows: [
          {
            id: 2,
            title: 'Vietnam AI & Product Summit 2026',
            dateText: '21/08/2026',
            ticketsSold: 420,
            ticketsTotal: 500,
            revenue: 168000000,
            statusLabel: 'Đang mở bán',
            statusTone: 'success',
          },
          {
            id: 1,
            title: 'Saigon Indie Acoustic Night 2026',
            dateText: '15/08/2026',
            ticketsSold: 580,
            ticketsTotal: 600,
            revenue: 58500000,
            statusLabel: 'Sắp hết vé',
            statusTone: 'coral',
          },
          {
            id: 3,
            title: 'Workshop Gốm Thủ Công & Cà Phê Sáng',
            dateText: '16/08/2026',
            ticketsSold: 78,
            ticketsTotal: 80,
            revenue: 22000000,
            statusLabel: 'Đang mở bán',
            statusTone: 'success',
          },
        ],
      };
    }
  },

  async getAllEvents(): Promise<EventItem[]> {
    try {
      const { data } = await axiosClient.get<ApiResponse<EventItem[]>>('/admin/events');
      return data.data;
    } catch {
      const raw = localStorage.getItem(STORAGE_KEYS.MOCK_EVENTS);
      return raw ? (JSON.parse(raw) as EventItem[]) : MOCK_EVENTS;
    }
  },

  async moderateEvent(eventId: number, status: EventStatus): Promise<EventItem> {
    try {
      const { data } = await axiosClient.patch<ApiResponse<EventItem>>(
        `/admin/events/${eventId}/status`,
        { status }
      );
      return data.data;
    } catch {
      const raw = localStorage.getItem(STORAGE_KEYS.MOCK_EVENTS);
      const list = raw ? (JSON.parse(raw) as EventItem[]) : MOCK_EVENTS;
      const updated = list.map((ev) => (ev.id === eventId ? { ...ev, status } : ev));
      localStorage.setItem(STORAGE_KEYS.MOCK_EVENTS, JSON.stringify(updated));
      return updated.find((ev) => ev.id === eventId)!;
    }
  },

  async getCategories(includeHidden = true): Promise<Category[]> {
    try {
      const endpoint = includeHidden ? '/admin/categories' : '/categories';
      const { data } = await axiosClient.get<ApiResponse<Category[]>>(endpoint);
      return data.data;
    } catch {
      const raw = localStorage.getItem(STORAGE_KEYS.MOCK_CATEGORIES);
      return raw ? (JSON.parse(raw) as Category[]) : MOCK_CATEGORIES;
    }
  },

  async createCategory(payload: { name: string; description?: string }): Promise<Category> {
    try {
      const { data } = await axiosClient.post<ApiResponse<Category>>('/admin/categories', payload);
      return data.data;
    } catch {
      const raw = localStorage.getItem(STORAGE_KEYS.MOCK_CATEGORIES);
      const list = raw ? (JSON.parse(raw) as Category[]) : MOCK_CATEGORIES;
      const slug = payload.name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-');
      const created: Category = {
        id: Date.now(),
        name: payload.name.trim(),
        slug,
        description: payload.description?.trim() || '',
        icon: 'category',
        isActive: true,
      };
      localStorage.setItem(STORAGE_KEYS.MOCK_CATEGORIES, JSON.stringify([...list, created]));
      return created;
    }
  },

  async toggleCategory(categoryId: number): Promise<Category[]> {
    try {
      await axiosClient.patch<ApiResponse<Category>>(`/admin/categories/${categoryId}/toggle`);
      return await this.getCategories(true);
    } catch {
      const raw = localStorage.getItem(STORAGE_KEYS.MOCK_CATEGORIES);
      const list = raw ? (JSON.parse(raw) as Category[]) : MOCK_CATEGORIES;
      const updated = list.map((c) =>
        c.id === categoryId ? { ...c, isActive: !c.isActive } : c
      );
      localStorage.setItem(STORAGE_KEYS.MOCK_CATEGORIES, JSON.stringify(updated));
      return updated;
    }
  },

  async getUsers(): Promise<User[]> {
    try {
      const { data } = await axiosClient.get<ApiResponse<User[]>>('/admin/users');
      return data.data;
    } catch {
      const raw = localStorage.getItem(STORAGE_KEYS.MOCK_USERS);
      return raw ? (JSON.parse(raw) as User[]) : MOCK_USERS;
    }
  },

  async updateUserStatus(userId: number, status: UserStatus): Promise<User> {
    try {
      const { data } = await axiosClient.patch<ApiResponse<User>>(
        `/admin/users/${userId}/status`,
        { status }
      );
      return data.data;
    } catch {
      const raw = localStorage.getItem(STORAGE_KEYS.MOCK_USERS);
      const list = raw ? (JSON.parse(raw) as User[]) : MOCK_USERS;
      const updated = list.map((u) => (u.id === userId ? { ...u, status } : u));
      localStorage.setItem(STORAGE_KEYS.MOCK_USERS, JSON.stringify(updated));
      return updated.find((u) => u.id === userId)!;
    }
  },
};
