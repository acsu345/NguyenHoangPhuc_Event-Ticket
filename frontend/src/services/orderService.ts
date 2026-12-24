import axiosClient from './axiosClient';
import { ApiResponse } from '@/types/auth.types';
import { CheckoutSelection, Order, OrderRequest } from '@/types/order.types';
import { Ticket } from '@/types/ticket.types';
import { MOCK_TICKETS } from '@/data/mockData';
import { STORAGE_KEYS } from '@/utils/constants';
import { ticketService } from './ticketService';

export const orderService = {
  saveCheckoutDraft(selection: CheckoutSelection) {
    sessionStorage.setItem(STORAGE_KEYS.CHECKOUT_DRAFT, JSON.stringify(selection));
  },

  getCheckoutDraft(): CheckoutSelection | null {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEYS.CHECKOUT_DRAFT);
      return raw ? (JSON.parse(raw) as CheckoutSelection) : null;
    } catch {
      return null;
    }
  },

  clearCheckoutDraft() {
    sessionStorage.removeItem(STORAGE_KEYS.CHECKOUT_DRAFT);
  },

  async createAndConfirmMockPayment(
    request: OrderRequest,
    draft: CheckoutSelection
  ): Promise<{ order: Order; issuedTickets: Ticket[] }> {
    try {
      const createRes = await axiosClient.post<ApiResponse<Order>>('/orders', request);
      const confirmRes = await axiosClient.post<ApiResponse<Order & { tickets?: Ticket[] }>>(
        `/orders/${createRes.data.data.id}/confirm-payment`,
        { paymentMethod: 'MOCK_QR_TRANSFER' }
      );
      const paidOrder = confirmRes.data.data;
      return {
        order: paidOrder,
        issuedTickets: paidOrder.tickets || [],
      };
    } catch (error: unknown) {
      const axiosErr = error as { response?: { status?: number; data?: { message?: string } } };
      if (axiosErr.response && axiosErr.response.status && axiosErr.response.status < 500) {
        throw new Error(axiosErr.response.data?.message || 'Không thể hoàn tất đơn đặt vé');
      }
      const orderId = Date.now();
      const order: Order = {
        id: orderId,
        orderCode: `1Z-ORD-${String(orderId).slice(-6)}`,
        eventId: draft.eventId,
        eventTitle: draft.eventTitle,
        buyerName: request.buyerName,
        buyerEmail: request.buyerEmail,
        buyerPhone: request.buyerPhone,
        totalAmount: draft.totalAmount,
        paymentMethod: 'MOCK_QR_TRANSFER',
        status: 'PAID',
        paidAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      };

      const existing = ticketService.getLocalTickets();
      const issuedTickets: Ticket[] = [];

      draft.items.forEach((item) => {
        for (let i = 0; i < item.quantity; i += 1) {
          const suffix = Math.floor(1000 + Math.random() * 9000);
          const tierTag = item.ticketTypeName.toUpperCase().includes('VIP')
            ? 'VIP'
            : item.ticketTypeName.toUpperCase().includes('EARLY')
            ? 'EB'
            : 'STD';
          const code = `1Z-${suffix}-${tierTag}`;
          issuedTickets.push({
            id: Date.now() + issuedTickets.length + 1,
            orderId,
            eventId: draft.eventId,
            eventTitle: draft.eventTitle,
            eventDateText: draft.eventDateText,
            eventLocation: draft.eventLocation,
            ticketTypeName: item.ticketTypeName,
            attendeeName: request.buyerName,
            ticketCode: code,
            qrToken: code,
            status: 'VALID',
            gateHint: 'Quét tại cổng A',
            checkedInAt: null,
            createdAt: new Date().toISOString(),
          });
        }
      });

      const merged = [...issuedTickets, ...(existing.length ? existing : MOCK_TICKETS)];
      localStorage.setItem(STORAGE_KEYS.MOCK_TICKETS, JSON.stringify(merged));
      return { order, issuedTickets };
    }
  },
};
