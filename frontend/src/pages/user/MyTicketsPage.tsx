import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Ticket } from '@/types/ticket.types';
import { ticketService } from '@/services/ticketService';
import { ETicketCard } from '@/components/tickets/ETicketCard';
import { QrCodeDisplay } from '@/components/tickets/QrCodeDisplay';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Modal } from '@/components/common/Modal';

export const MyTicketsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [zoomTicket, setZoomTicket] = useState<Ticket | null>(null);
  const [shareToast, setShareToast] = useState('');

  const justBooked = searchParams.get('booked') === '1';

  useEffect(() => {
    ticketService
      .getMyTickets()
      .then(setTickets)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingSpinner label="Đang tải ví vé điện tử..." />;
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="inline-flex self-start items-center px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
            Ví vé điện tử cá nhân
          </span>
          <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface">
            Vé của tôi
          </h1>
          <p className="font-body text-body-lg text-on-surface-muted">
            Quản lý vé đã đặt và xuất trình mã QR tại cổng sự kiện để check-in nhanh chóng.
          </p>
        </div>
      </header>

      {justBooked && (
        <div className="p-4 rounded-xl bg-success-container border border-success/30 text-on-success-container flex items-center gap-3">
          <span className="material-symbols-outlined text-title-lg">check_circle</span>
          <p className="font-label text-label-md">
            Đặt vé thành công! Mã QR E-Ticket của bạn đã được kích hoạt và sẵn sàng check-in tại cổng.
          </p>
        </div>
      )}

      {shareToast && (
        <div className="p-3.5 rounded-md bg-primary-container text-on-primary-container font-label text-label-md">
          {shareToast}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (8 cols): Modern Digital Pass E-Ticket Cards */}
        <section aria-label="Danh sách vé điện tử" className="lg:col-span-8 flex flex-col gap-6">
          {tickets.length === 0 ? (
            <div className="bg-surface-card border border-outline rounded-xl p-10 text-center flex flex-col items-center gap-4">
              <span className="material-symbols-outlined text-display-lg text-on-surface-muted">
                confirmation_number
              </span>
              <p className="font-title text-title-lg text-on-surface">Bạn chưa có vé nào</p>
              <Link
                to="/"
                className="px-5 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md"
              >
                Khám phá sự kiện ngay
              </Link>
            </div>
          ) : (
            tickets.map((ticket) => (
              <ETicketCard key={ticket.id} ticket={ticket} onZoomQr={setZoomTicket} />
            ))
          )}
        </section>

        {/* Right Column (4 cols): Attendee Check-in Guide & Actions */}
        <aside aria-label="Hướng dẫn sử dụng vé" className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-surface-card border border-outline rounded-xl p-6 shadow-sm flex flex-col gap-5">
            <header className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  info
                </span>
              </span>
              <div>
                <h2 className="font-headline text-title-lg text-on-surface">Hướng dẫn vào cổng</h2>
                <p className="font-body text-body-md text-on-surface-muted">
                  Áp dụng cho vé sự kiện 1Zone
                </p>
              </div>
            </header>

            <ol className="flex flex-col gap-4 border-t border-outline pt-4">
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm flex items-center justify-center shrink-0">
                  1
                </span>
                <p className="font-body text-body-md text-on-surface">
                  Tăng độ sáng màn hình điện thoại trước khi đến quầy kiểm soát (hoặc bấm vào QR để phóng to).
                </p>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm flex items-center justify-center shrink-0">
                  2
                </span>
                <p className="font-body text-body-md text-on-surface">
                  Di chuyển đến <strong>Cổng A (Làn ưu tiên)</strong> mở cửa trước giờ sự kiện 30 phút.
                </p>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm flex items-center justify-center shrink-0">
                  3
                </span>
                <p className="font-body text-body-md text-on-surface">
                  Quét mã QR trong 1,4 giây. Mỗi mã QR chỉ có hiệu lực check-in duy nhất 1 lần.
                </p>
              </li>
            </ol>

            <div className="border-t border-outline pt-4 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  if (tickets[0]) {
                    navigator.clipboard?.writeText(tickets[0].ticketCode);
                    setShareToast(`Đã sao chép mã vé ${tickets[0].ticketCode} để chuyển nhượng.`);
                    setTimeout(() => setShareToast(''), 3000);
                  }
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  share
                </span>
                <span>Gửi tặng / Chuyển nhượng vé</span>
              </button>
              <Link
                to="/"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-surface text-on-surface border border-outline font-label text-label-md hover:bg-surface-muted transition-colors duration-state-change"
              >
                <span>Khám phá thêm sự kiện</span>
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {/* Modal phóng to mã QR để quét cổng dễ dàng */}
      <Modal
        open={Boolean(zoomTicket)}
        title={zoomTicket ? `Mã QR Check-in • ${zoomTicket.ticketCode}` : ''}
        onClose={() => setZoomTicket(null)}
      >
        {zoomTicket && (
          <div className="flex flex-col items-center gap-4 text-center">
            <p className="font-title text-title-md text-on-surface">{zoomTicket.eventTitle}</p>
            <QrCodeDisplay value={zoomTicket.qrToken} size={220} />
            <p className="font-mono text-mono-md text-primary">{zoomTicket.ticketCode}</p>
            <p className="font-body text-body-md text-on-surface-muted">
              Đưa mã QR này trước camera tại cổng check-in của Ban tổ chức.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
};
