import React from 'react';
import { Link } from 'react-router-dom';
import { Ticket } from '@/types/ticket.types';
import { QrCodeDisplay } from './QrCodeDisplay';

interface ETicketCardProps {
  ticket: Ticket;
  onZoomQr?: (ticket: Ticket) => void;
}

export const ETicketCard: React.FC<ETicketCardProps> = ({ ticket, onZoomQr }) => {
  const isCheckedIn = ticket.status === 'CHECKED_IN';
  const isVip = ticket.ticketTypeName.toLowerCase().includes('vip');

  return (
    <article
      className={`bg-surface-card rounded-xl shadow-sm overflow-hidden grid grid-cols-1 sm:grid-cols-12 ${
        isCheckedIn ? 'border border-outline' : 'border-2 border-primary'
      }`}
    >
      {/* Left Stub */}
      <div className="sm:col-span-8 p-4 sm:p-6 flex flex-col justify-between gap-4">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center px-3 py-0.5 rounded-full font-label text-label-sm ${
                isVip
                  ? 'bg-warning-container text-on-warning-container'
                  : 'bg-surface-muted text-on-surface'
              }`}
            >
              Hạng {ticket.ticketTypeName}
            </span>

            {isCheckedIn ? (
              <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-surface-muted text-on-surface-muted font-label text-label-sm">
                <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                  check_circle
                </span>
                <span>Đã check-in</span>
              </span>
            ) : (
              <span
                role="status"
                className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
                <span>Chưa sử dụng</span>
              </span>
            )}
          </div>

          <h2 className="font-headline text-headline-md text-on-surface">{ticket.eventTitle}</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <div className="p-3 rounded-md bg-surface border border-outline flex items-center gap-2.5">
            <span
              className={`material-symbols-outlined text-title-md ${
                isCheckedIn ? 'text-on-surface-muted' : 'text-primary'
              }`}
              aria-hidden="true"
            >
              calendar_today
            </span>
            <div className="flex flex-col">
              <span className="font-label text-label-sm text-on-surface-muted">Thời gian</span>
              <span className="font-label text-label-md text-on-surface tabular-nums">
                {ticket.eventDateText}
              </span>
            </div>
          </div>

          <div className="p-3 rounded-md bg-surface border border-outline flex items-center gap-2.5">
            <span
              className={`material-symbols-outlined text-title-md ${
                isCheckedIn ? 'text-on-surface-muted' : 'text-primary'
              }`}
              aria-hidden="true"
            >
              location_on
            </span>
            <div className="flex flex-col">
              <span className="font-label text-label-sm text-on-surface-muted">Địa điểm</span>
              <span className="font-label text-label-md text-on-surface">{ticket.eventLocation}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-outline">
          <div className="flex items-center gap-3">
            <span className="font-body text-body-md text-on-surface-muted">
              {isCheckedIn ? ticket.gateHint || 'Đã xác thực tại cổng' : `Chủ vé: ${ticket.attendeeName}`}
            </span>
            {isCheckedIn && (
              <Link
                to={`/events/${ticket.eventId}/survey`}
                className="font-label text-label-sm text-primary hover:underline"
              >
                Gửi khảo sát →
              </Link>
            )}
          </div>
          <span
            className={`font-mono text-mono-md tabular-nums ${
              isCheckedIn ? 'text-on-surface-muted' : 'text-primary'
            }`}
          >
            {ticket.ticketCode}
          </span>
        </div>
      </div>

      {/* Right Stub (Perforated QR) */}
      <div className="sm:col-span-4 p-4 sm:p-6 bg-surface-muted border-t sm:border-t-0 sm:border-l border-dashed border-outline-strong flex flex-col items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => onZoomQr?.(ticket)}
          className="hover:scale-[1.03] active:scale-[0.98] transition-transform duration-state-change focus:outline-none"
          title="Nhấn để phóng to mã QR"
        >
          <QrCodeDisplay value={ticket.qrToken} size={isCheckedIn ? 108 : 124} dimmed={isCheckedIn} />
        </button>
        <span
          className={`font-label text-label-sm ${
            isCheckedIn ? 'text-on-surface-muted' : 'text-on-surface'
          }`}
        >
          {isCheckedIn ? 'Đã xác thực' : ticket.gateHint || 'Quét tại cổng A'}
        </span>
        {!isCheckedIn && (
          <button
            type="button"
            onClick={() => onZoomQr?.(ticket)}
            className="sm:hidden inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm"
          >
            <span className="material-symbols-outlined text-label-md">zoom_in</span>
            <span>Phóng to QR</span>
          </button>
        )}
      </div>
    </article>
  );
};
