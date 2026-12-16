import axiosClient from './axiosClient';
import { ApiResponse } from '@/types/auth.types';
import { Ticket } from '@/types/ticket.types';
import { MOCK_TICKETS } from '@/data/mockData';
import { STORAGE_KEYS } from '@/utils/constants';

export const ticketService = {
  getLocalTickets(): Ticket[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.MOCK_TICKETS);
      return raw ? (JSON.parse(raw) as Ticket[]) : MOCK_TICKETS;
    } catch {
      return MOCK_TICKETS;
    }
  },

  async getMyTickets(): Promise<Ticket[]> {
    try {
      const { data } = await axiosClient.get<ApiResponse<Ticket[]>>('/tickets/my');
      return data.data;
    } catch {
      return this.getLocalTickets();
    }
  },
};
