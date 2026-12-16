export type OrderStatus = 'PENDING' | 'PAID' | 'CANCELLED' | 'EXPIRED';

export interface OrderLineItem {
  ticketTypeId: number;
  ticketTypeName: string;
  unitPrice: number;
  quantity: number;
}

export interface CheckoutSelection {
  eventId: number;
  eventTitle: string;
  eventDateText: string;
  eventLocation: string;
  items: OrderLineItem[];
  totalAmount: number;
}

export interface OrderRequest {
  eventId: number;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  items: { ticketTypeId: number; quantity: number }[];
}

export interface Order {
  id: number;
  orderCode: string;
  eventId: number;
  eventTitle: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  totalAmount: number;
  paymentMethod: string;
  status: OrderStatus;
  paidAt?: string;
  createdAt: string;
}
