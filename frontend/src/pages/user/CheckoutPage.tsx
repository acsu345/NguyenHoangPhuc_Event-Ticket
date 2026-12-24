import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { orderService } from '@/services/orderService';
import { QrCodeDisplay } from '@/components/tickets/QrCodeDisplay';
import { formatCurrencyNumeric } from '@/utils/formatCurrency';

export const CheckoutPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const draft = orderService.getCheckoutDraft();

  const [buyerName, setBuyerName] = useState(user?.fullName || 'Nguyễn Minh Anh');
  const [buyerEmail, setBuyerEmail] = useState(user?.email || 'attendee@bbticket.vn');
  const [buyerPhone, setBuyerPhone] = useState(user?.phone || '0901000003');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!draft) {
    return (
      <div className="bg-surface-card border border-outline rounded-xl p-10 text-center flex flex-col items-center gap-4">
        <span className="material-symbols-outlined text-display-lg text-on-surface-muted">
          shopping_bag
        </span>
        <h1 className="font-headline text-headline-md text-on-surface">
          Chưa có thông tin đặt vé
        </h1>
        <p className="font-body text-body-md text-on-surface-muted">
          Vui lòng chọn sự kiện và hạng vé bạn muốn tham dự trước khi thanh toán.
        </p>
        <Link
          to="/"
          className="px-5 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md"
        >
          Khám phá sự kiện
        </Link>
      </div>
    );
  }

  const handleConfirmPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      await orderService.createAndConfirmMockPayment(
        {
          eventId: draft.eventId,
          buyerName,
          buyerEmail,
          buyerPhone,
          items: draft.items.map((i) => ({
            ticketTypeId: i.ticketTypeId,
            quantity: i.quantity,
          })),
        },
        draft
      );
      orderService.clearCheckoutDraft();
      navigate('/my-tickets?booked=1');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Đặt vé thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1.5">
        <span className="inline-flex self-start items-center px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
          Thanh toán mô phỏng &amp; Xuất vé tức thì
        </span>
        <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface">
          Xác nhận đặt vé
        </h1>
      </header>

      {errorMsg && (
        <div className="p-4 rounded-lg bg-error-container text-on-error-container font-label text-label-md">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleConfirmPayment} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Attendee Info & Mock Bank Transfer QR (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <section className="bg-surface-card border border-outline rounded-xl p-6 shadow-sm flex flex-col gap-5">
            <h2 className="font-headline text-title-lg text-on-surface">
              1. Thông tin người nhận vé điện tử
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 flex flex-col gap-1.5">
                <label htmlFor="buyer-name" className="font-label text-label-md text-on-surface">
                  Họ và tên người nhận
                </label>
                <input
                  id="buyer-name"
                  type="text"
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="px-3.5 py-2.5 rounded-md bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="buyer-email" className="font-label text-label-md text-on-surface">
                  Email nhận mã QR
                </label>
                <input
                  id="buyer-email"
                  type="email"
                  required
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  className="px-3.5 py-2.5 rounded-md bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="buyer-phone" className="font-label text-label-md text-on-surface">
                  Số điện thoại
                </label>
                <input
                  id="buyer-phone"
                  type="tel"
                  required
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  className="px-3.5 py-2.5 rounded-md bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
            </div>
          </section>

          <section className="bg-surface-card border border-outline rounded-xl p-6 shadow-sm flex flex-col sm:flex-row items-center gap-6">
            <QrCodeDisplay
              value={`1ZONE-PAY|EVENT=${draft.eventId}|AMOUNT=${draft.totalAmount}`}
              size={140}
            />
            <div className="flex flex-col gap-2">
              <span className="inline-flex self-start px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                Thanh toán QR giả lập (Sandbox)
              </span>
              <h2 className="font-headline text-title-lg text-on-surface">
                Quét mã chuyển khoản mô phỏng
              </h2>
              <p className="font-body text-body-md text-on-surface-muted">
                Hệ thống mô phỏng giao dịch tức thì. Bấm <strong>Xác nhận thanh toán</strong> để tự động cấp vé điện tử kèm mã QR vào mục <strong>Vé của tôi</strong>.
              </p>
            </div>
          </section>
        </div>

        {/* Right: Digital Ticket-Stub Summary (5 cols) */}
        <aside className="lg:col-span-5">
          <article className="bg-surface-card border border-outline rounded-xl shadow-sm overflow-hidden flex flex-col">
            <header className="p-6 bg-surface-muted border-b border-dashed border-outline-strong flex flex-col gap-1">
              <span className="font-label text-label-sm text-primary">CHI TIẾT ĐƠN ĐẶT VÉ</span>
              <h2 className="font-headline text-title-lg text-on-surface">{draft.eventTitle}</h2>
              <p className="font-body text-body-md text-on-surface-muted">
                {draft.eventDateText} • {draft.eventLocation}
              </p>
            </header>

            <div className="p-6 flex flex-col gap-4">
              {draft.items.map((item) => (
                <div
                  key={item.ticketTypeId}
                  className="flex items-center justify-between text-on-surface"
                >
                  <span className="font-body text-body-md">
                    {item.quantity} × {item.ticketTypeName}
                  </span>
                  <span className="font-mono text-mono-md tabular-nums">
                    {formatCurrencyNumeric(item.quantity * item.unitPrice)}
                  </span>
                </div>
              ))}

              <div className="border-t border-dashed border-outline-strong pt-4 flex items-center justify-between">
                <span className="font-title text-title-md text-on-surface">Tổng thanh toán</span>
                <span className="font-headline text-headline-md text-primary tabular-nums">
                  {formatCurrencyNumeric(draft.totalAmount)}
                </span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover disabled:opacity-60 transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md">verified</span>
                <span>{submitting ? 'Đang phát hành vé QR...' : 'Xác nhận thanh toán'}</span>
              </button>
            </div>
          </article>
        </aside>
      </form>
    </div>
  );
};
