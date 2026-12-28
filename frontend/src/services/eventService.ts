import axiosClient from './axiosClient';
import { ApiResponse } from '@/types/auth.types';
import { Category, EventFilterParams, EventItem } from '@/types/event.types';
import { MOCK_CATEGORIES, MOCK_EVENTS } from '@/data/mockData';
import { STORAGE_KEYS } from '@/utils/constants';

function loadStoredEvents(): EventItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MOCK_EVENTS);
    return raw ? (JSON.parse(raw) as EventItem[]) : MOCK_EVENTS;
  } catch {
    return MOCK_EVENTS;
  }
}

function saveStoredEvents(events: EventItem[]) {
  localStorage.setItem(STORAGE_KEYS.MOCK_EVENTS, JSON.stringify(events));
}

const DEFAULT_EVENT_BANNER =
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80';

function normalizeEvent(ev: EventItem): EventItem {
  return {
    ...ev,
    bannerUrl: ev.bannerUrl || DEFAULT_EVENT_BANNER,
  };
}

export const eventService = {
  async getCategories(): Promise<Category[]> {
    try {
      const { data } = await axiosClient.get<ApiResponse<Category[]>>('/categories');
      return data.data;
    } catch {
      const raw = localStorage.getItem(STORAGE_KEYS.MOCK_CATEGORIES);
      return raw ? (JSON.parse(raw) as Category[]) : MOCK_CATEGORIES;
    }
  },

  async getPublicEvents(filters?: EventFilterParams): Promise<EventItem[]> {
    try {
      const params: Record<string, string> = {};
      if (filters?.keyword) params.keyword = filters.keyword;
      if (filters?.categorySlug && filters.categorySlug !== 'all') {
        params.categorySlug = filters.categorySlug;
      }
      if (filters?.location && filters.location !== 'ALL') {
        params.location = filters.location;
      }
      if (filters?.priceType && filters.priceType !== 'ALL') {
        params.priceType = filters.priceType;
      }
      const { data } = await axiosClient.get<ApiResponse<EventItem[]>>('/events', { params });
      return data.data.map(normalizeEvent);
    } catch {
      let list = loadStoredEvents().filter((e) => e.status === 'APPROVED');
      if (filters?.keyword) {
        const kw = filters.keyword.trim().toLowerCase();
        list = list.filter(
          (e) =>
            e.title.toLowerCase().includes(kw) ||
            e.location.toLowerCase().includes(kw) ||
            e.categoryName.toLowerCase().includes(kw)
        );
      }
      if (filters?.categorySlug && filters.categorySlug !== 'all') {
        list = list.filter((e) => e.categorySlug === filters.categorySlug);
      }
      if (filters?.location && filters.location !== 'ALL') {
        list = list.filter((e) => e.location.toLowerCase().includes(filters.location!.toLowerCase()));
      }
      if (filters?.timeRange === 'THIS_WEEKEND') {
        list = list.filter((e) => {
          const day = new Date(e.startTime).getDay();
          return day === 0 || day === 5 || day === 6;
        });
      }
      if (filters?.priceType === 'FREE') {
        list = list.filter((e) => e.ticketTypes.some((t) => t.price === 0));
      } else if (filters?.priceType === 'PAID') {
        list = list.filter((e) => e.ticketTypes.every((t) => t.price > 0));
      }
      return list.map(normalizeEvent);
    }
  },

  async getEventById(idOrSlug: string | number): Promise<EventItem | undefined> {
    try {
      const { data } = await axiosClient.get<ApiResponse<EventItem>>(`/events/${idOrSlug}`);
      return normalizeEvent(data.data);
    } catch {
      const list = loadStoredEvents();
      const found = list.find(
        (e) => String(e.id) === String(idOrSlug) || e.slug === String(idOrSlug)
      );
      return found ? normalizeEvent(found) : undefined;
    }
  },

  async getOrganizerEvents(): Promise<EventItem[]> {
    try {
      const { data } = await axiosClient.get<ApiResponse<EventItem[]>>('/organizer/events');
      return data.data;
    } catch {
      return loadStoredEvents();
    }
  },

  async saveOrganizerEvent(
    payload: Omit<EventItem, 'id' | 'slug' | 'organizerId' | 'organizerName' | 'status'> & {
      id?: number;
    }
  ): Promise<EventItem> {
    const normalizeDt = (dt: string) => (dt.length === 16 ? `${dt}:00` : dt);
    const apiBody = {
      title: payload.title,
      categoryId: payload.categoryId,
      description: payload.description,
      bannerUrl: payload.bannerUrl,
      location: payload.location,
      address: payload.address,
      startTime: normalizeDt(payload.startTime),
      endTime: normalizeDt(payload.endTime),
      ticketTypes: payload.ticketTypes.map((t) => ({
        id: t.id > 1000000000 ? undefined : t.id,
        name: t.name,
        description: t.description,
        price: t.price,
        totalQuantity: t.totalQuantity,
        maxPerOrder: t.maxPerOrder,
      })),
    };
    try {
      if (payload.id) {
        const { data } = await axiosClient.put<ApiResponse<EventItem>>(
          `/organizer/events/${payload.id}`,
          apiBody
        );
        return normalizeEvent(data.data);
      }
      const { data } = await axiosClient.post<ApiResponse<EventItem>>('/organizer/events', apiBody);
      return normalizeEvent(data.data);
    } catch {
      const events = loadStoredEvents();
      const slug = payload.title
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      if (payload.id) {
        const updated = events.map((ev) =>
          ev.id === payload.id ? { ...ev, ...payload, slug } : ev
        );
        saveStoredEvents(updated);
        return updated.find((ev) => ev.id === payload.id)!;
      }

      const newId = Date.now();
      const created: EventItem = {
        ...payload,
        id: newId,
        slug: `${slug}-${newId}`,
        organizerId: 2,
        organizerName: '1Zone Organizer',
        organizerVerified: true,
        status: 'APPROVED',
        ticketTypes: payload.ticketTypes.map((t, idx) => ({
          ...t,
          id: t.id || newId + idx + 1,
          eventId: newId,
        })),
      };
      saveStoredEvents([created, ...events]);
      return created;
    }
  },
};
