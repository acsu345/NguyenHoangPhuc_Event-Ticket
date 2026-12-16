export type TicketStatus = 'VALID' | 'CHECKED_IN' | 'CANCELLED';

export interface Ticket {
  id: number;
  orderId: number;
  eventId: number;
  eventTitle: string;
  eventDateText: string;
  eventLocation: string;
  ticketTypeName: string;
  attendeeName: string;
  ticketCode: string;
  qrToken: string;
  status: TicketStatus;
  gateHint?: string;
  checkedInAt?: string | null;
  createdAt: string;
}
