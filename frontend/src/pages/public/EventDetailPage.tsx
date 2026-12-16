import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { EventItem } from '@/types/event.types';
import { OrderLineItem } from '@/types/order.types';
import { eventService } from '@/services/eventService';
import { orderService } from '@/services/orderService';
import { TicketTierSelector } from '@/components/events/TicketTierSelector';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { formatCurrencyNumeric } from '@/utils/formatCurrency';
import { formatDateOnly, formatTimeRange } from '@/utils/formatDate';
import { DEFAULT_AVATAR_URL } from '@/utils/constants';

export const EventDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantities, setQuantities] = useState<Record<number, number>>({});

  useEffect(() => {
    let active = true;
    setLoading(true);
    eventService
      .getEventById(id || '1')
      .then((found) => {
        if (!active || !found) return;
        setEvent(found);
        const initial: Record<number, number> = {};
        if (found.ticketTypes[0]) {
          initial[found.ticketTypes[0].id] = 1;
        }
        setQuantities(initial);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const selectedLines: OrderLineItem[] = useMemo(() => {
    if (!event) return [];
    return event.ticketTypes
      .filter((t) => (quantities[t.id] || 0) > 0)
      .map((t) => ({
        ticketTypeId: t.id,
        ticketTypeName: t.name,
        unitPrice: t.price,
        quantity: quantities[t.id],
      }));
  }, [event, quantities]);

  const totalAmount = useMemo(
    () => selectedLines.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [selectedLines]
  );

  if (loading) {
    return <LoadingSpinner label="Đang tải chi tiết sự kiện..." />;
  }

  if (!event) {
    return (
      <div className="bg-surface-card border border-outline rounded-xl p-10 text-center flex flex-col items-center gap-4">
        <h1 className="font-headline text-headline-md text-on-surface">Không tìm thấy sự kiện</h1>
        <Link
          to="/"
          className="px-5 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md"
        >
          Quay về trang chủ
        </Link>
      </div>
    );
  }

  const totalTickets = event.ticketTypes.reduce((sum, t) => sum + t.totalQuantity, 0);
  const soldTickets = event.ticketTypes.reduce(
    (sum, t) => sum + (t.totalQuantity - t.remainingQuantity),
    0
  );

  const handleProceedCheckout = () => {
    if (selectedLines.length === 0) return;
    orderService.saveCheckoutDraft({
      eventId: event.id,
      eventTitle: event.title,
      eventDateText: `${formatDateOnly(event.startTime)} • ${formatTimeRange(
        event.startTime,
        event.endTime
      )}`,
      eventLocation: event.location,
      items: selectedLines,
      totalAmount,
    });
    navigate('/checkout');
  };

  return (
    <div className="flex flex-col gap-10">
      {/* Top Breadcrumb & Sold Counter */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-muted hover:text-primary transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_back
          </span>
          <span>Khám phá sự kiện</span>
        </Link>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-card border border-outline font-label text-label-sm text-on-surface-muted">
          <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
          <span>
            {soldTickets} / {totalTickets} vé đã đặt
          </span>
        </span>
      </div>

      {/* Modern Bento Split Hero */}
      <section aria-label="Tổng quan sự kiện" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Editorial Typography + Organizer Pill + Bento Info Tiles (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
              {event.categoryName}
            </span>
            <span
              role="status"
              className="inline-flex items-center px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm"
            >
              Đang mở bán
            </span>
          </div>

          <div className="flex flex-col gap-3">
            <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface text-balance">
              {event.title}
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted text-pretty max-w-prose">
              {event.description}
            </p>
          </div>

          {/* Organizer Pill */}
          <div className="flex items-center gap-3">
            <img
              src={DEFAULT_AVATAR_URL}
              alt={event.organizerName}
              className="w-9 h-9 rounded-full object-cover border border-outline"
            />
            <div className="flex flex-col">
              <span className="font-label text-label-md text-on-surface">
                Tổ chức bởi {event.organizerName}
              </span>
              <span className="font-body text-label-sm text-on-surface-muted">
                Đối tác xác thực • {event.organizerEventsCount || 12} sự kiện đã tổ chức
              </span>
            </div>
          </div>

          {/* Bento Date & Venue Tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="bg-surface-card border border-outline rounded-lg p-4 flex items-center gap-3.5 shadow-sm">
              <span className="w-11 h-11 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  calendar_month
                </span>
              </span>
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-on-surface-muted">
                  {formatDateOnly(event.startTime)}
                </span>
                <span className="font-title text-title-md text-on-surface tabular-nums">
                  {formatTimeRange(event.startTime, event.endTime)}
                </span>
              </div>
            </div>

            <div className="bg-surface-card border border-outline rounded-lg p-4 flex items-center gap-3.5 shadow-sm">
              <span className="w-11 h-11 rounded-md bg-coral-container text-on-coral-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  location_on
                </span>
              </span>
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-on-surface-muted">
                  {event.location}
                </span>
                <span className="font-title text-title-md text-on-surface">{event.address}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Clean Framed Cover Visual + Quick Highlights (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-surface-card border border-outline rounded-xl p-2 shadow-sm">
            <div className="aspect-video w-full rounded-lg overflow-hidden bg-surface-muted">
              <img
                src={event.bannerUrl}
                alt={event.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {(
              event.highlights || [
                { value: '12', label: 'Phiên chia sẻ', tone: 'default' },
                { value: '1,4s', label: 'Check-in QR', tone: 'primary' },
                { value: '24+', label: 'Gian hàng', tone: 'default' },
              ]
            ).map((hl) => (
              <div
                key={hl.label}
                className="bg-surface-card border border-outline rounded-md p-3 text-center"
              >
                <p
                  className={`font-headline text-title-lg tabular-nums ${
                    hl.tone === 'primary' ? 'text-primary' : 'text-on-surface'
                  }`}
                >
                  {hl.value}
                </p>
                <p className="font-label text-label-sm text-on-surface-muted">{hl.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ticket Selection Grid (8 cols) + Digital Pass Order Summary (4 cols) */}
      <section aria-label="Chọn hạng vé và đặt chỗ" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 flex flex-col gap-5">
          <header>
            <h2 className="font-headline text-headline-md text-on-surface">Chọn hạng vé của bạn</h2>
            <p className="font-body text-body-md text-on-surface-muted">
              Nhấn cộng/trừ để chọn số lượng từng hạng vé phù hợp.
            </p>
          </header>

          <TicketTierSelector
            tiers={event.ticketTypes}
            quantities={quantities}
            onChangeQuantity={(tierId, nextQty) =>
              setQuantities((prev) => ({ ...prev, [tierId]: nextQty }))
            }
          />
        </div>

        {/* Right: Digital Ticket-Stub Order Summary */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <article className="bg-surface-card text-on-surface-card border border-outline rounded-lg shadow-sm overflow-hidden flex flex-col">
            <header className="p-6 bg-surface-muted border-b border-dashed border-outline-strong flex items-center justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm text-primary">TÓM TẮT ĐƠN HÀNG</span>
                <h2 className="font-headline text-title-lg text-on-surface">Vé điện tử QR</h2>
              </div>
              <span className="w-10 h-10 rounded-md bg-surface-card border border-outline flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-primary" aria-hidden="true">
                  qr_code_2
                </span>
              </span>
            </header>

            <div className="p-6 flex flex-col gap-5">
              <div className="flex flex-col gap-3">
                {selectedLines.length === 0 ? (
                  <p className="font-body text-body-md text-on-surface-muted">
                    Chưa có vé nào được chọn.
                  </p>
                ) : (
                  selectedLines.map((line) => (
                    <div
                      key={line.ticketTypeId}
                      className="flex items-center justify-between text-on-surface"
                    >
                      <span className="font-body text-body-md">
                        {line.quantity} × {line.ticketTypeName}
                      </span>
                      <span className="font-mono text-mono-md tabular-nums">
                        {formatCurrencyNumeric(line.quantity * line.unitPrice)}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="border-t border-dashed border-outline-strong pt-4 flex flex-col gap-2">
                <div className="flex items-center justify-between text-on-surface-muted">
                  <span className="font-body text-body-md">Phí dịch vụ QR</span>
                  <span className="font-mono text-mono-md tabular-nums">0đ</span>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="font-title text-title-md text-on-surface">Tổng thanh toán</span>
                  <span className="font-headline text-headline-md text-primary tabular-nums">
                    {formatCurrencyNumeric(totalAmount)}
                  </span>
                </div>
              </div>

              <footer className="flex flex-col gap-3 pt-1">
                <button
                  type="button"
                  disabled={selectedLines.length === 0}
                  onClick={handleProceedCheckout}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover disabled:opacity-50 transition-colors duration-state-change"
                >
                  <span>Đặt vé ngay</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
                <p className="font-body text-label-sm text-on-surface-muted text-center">
                  Nhận mã QR tức thì • Hỗ trợ đổi trả trước 48h
                </p>
              </footer>
            </div>
          </article>
        </aside>
      </section>
    </div>
  );
};
