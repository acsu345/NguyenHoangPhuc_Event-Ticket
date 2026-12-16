import React, { useEffect, useState } from 'react';
import { CheckinLog, CheckinVerifyResponse, ScanMethod } from '@/types/checkin.types';
import { checkinService } from '@/services/checkinService';
import { QrCameraScanner } from '@/components/checkin/QrCameraScanner';
import { ManualCheckinInput } from '@/components/checkin/ManualCheckinInput';

export const CheckinPage: React.FC = () => {
  const activeEventId = 2;
  const [logs, setLogs] = useState<CheckinLog[]>([]);
  const [lastResult, setLastResult] = useState<CheckinVerifyResponse | null>(null);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    checkinService.getEventCheckinLogs(activeEventId).then(setLogs);
  }, []);

  const handleVerify = async (code: string, scanMethod: ScanMethod) => {
    setVerifying(true);
    try {
      const res = await checkinService.verifyCheckin({
        eventId: activeEventId,
        code,
        scanMethod,
      });
      setLastResult(res);
      setLogs((prev) => [res.log, ...prev]);
    } finally {
      setVerifying(false);
    }
  };

  const successCount = 342 + logs.filter((l) => l.result === 'SUCCESS').length - 3;
  const totalRegistered = 420;
  const rate = ((Math.min(totalRegistered, successCount) / totalRegistered) * 100)
    .toFixed(1)
    .replace('.', ',');

  return (
    <div className="flex flex-col gap-8">
      {/* Page Header & Live Check-in Counter */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface">
            Trạm Quét QR Check-in
          </h1>
          <p className="font-body text-body-lg text-on-surface-muted">
            Xác thực vé điện tử tại cổng cho sự kiện{' '}
            <strong>Vietnam AI &amp; Product Summit 2026</strong>.
          </p>
        </div>

        <div className="bg-surface-card border border-outline rounded-xl px-5 py-3 flex items-center gap-4 shadow-sm shrink-0">
          <div className="flex flex-col">
            <span className="font-label text-label-sm text-on-surface-muted">Đã vào cổng</span>
            <span className="font-headline text-headline-md text-primary tabular-nums">
              {Math.max(342, successCount)} / {totalRegistered}
            </span>
          </div>
          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums">
            {rate}%
          </span>
        </div>
      </header>

      {/* 2-Column Admin Operations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left (5 cols): Focused QR Camera Scanner + Manual Input */}
        <section
          aria-label="Khung quét mã QR"
          className="lg:col-span-5 bg-surface-card border border-outline rounded-xl p-6 shadow-sm flex flex-col gap-5"
        >
          <QrCameraScanner onScanSuccess={(code) => handleVerify(code, 'CAMERA')} />

          {/* Live Scan Verification Result */}
          {lastResult ? (
            <div
              className={`p-4 rounded-md border flex items-start gap-3 ${
                lastResult.result === 'SUCCESS'
                  ? 'bg-success-container border-outline text-on-success-container'
                  : lastResult.result === 'DUPLICATE'
                  ? 'bg-coral-container border-outline text-on-coral-container'
                  : 'bg-error-container border-outline text-on-error-container'
              }`}
            >
              <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
                {lastResult.result === 'SUCCESS'
                  ? 'verified'
                  : lastResult.result === 'DUPLICATE'
                  ? 'warning'
                  : 'error'}
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="font-title text-title-md">
                  {lastResult.result === 'SUCCESS'
                    ? 'Check-in hợp lệ!'
                    : lastResult.result === 'DUPLICATE'
                    ? 'Cảnh báo: Vé đã quét trước đó!'
                    : 'Mã vé không hợp lệ!'}
                </span>
                <span className="font-body text-body-md tabular-nums">{lastResult.message}</span>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-md border border-outline bg-surface flex items-start gap-3 text-on-surface-muted">
              <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
                qr_code_2
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="font-title text-title-md text-on-surface">Sẵn sàng xác thực</span>
                <span className="font-body text-body-md">
                  Quét mã QR hoặc nhập mã vé bên dưới để kiểm tra hợp lệ / chặn quét trùng.
                </span>
              </div>
            </div>
          )}

          {/* Manual Code Verification */}
          <ManualCheckinInput
            verifying={verifying}
            onVerify={(code) => handleVerify(code, 'MANUAL')}
          />

          <p className="font-body text-label-sm text-on-surface-muted">
            Mẹo demo: thử nhập <code className="font-mono text-primary">1Z-8492-VIP</code> (lần 1 hợp lệ, lần 2 chặn quét trùng).
          </p>
        </section>

        {/* Right (7 cols): Live Check-in Log Table */}
        <section aria-label="Lịch sử check-in gần nhất" className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">
              Lịch sử check-in gần nhất
            </h2>
            <span className="font-label text-label-sm text-on-surface-muted">
              Cập nhật theo thời gian thực
            </span>
          </div>

          <div className="bg-surface-card border border-outline rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-muted border-b border-outline">
                  <tr>
                    <th scope="col" className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">
                      Khách tham dự
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">
                      Hạng vé
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">
                      Thời gian
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">
                      Trạng thái
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline">
                  {logs.map((log) => (
                    <tr
                      key={log.id}
                      className="hover:bg-surface transition-colors duration-state-change"
                    >
                      <td className="px-5 py-4">
                        <div className="flex flex-col">
                          <span className="font-title text-title-md text-on-surface">
                            {log.attendeeName}
                          </span>
                          <span className="font-mono text-label-sm text-on-surface-muted tabular-nums">
                            {log.ticketCode}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                            log.ticketTypeName.includes('VIP')
                              ? 'bg-warning-container text-on-warning-container'
                              : log.ticketTypeName.includes('Early')
                              ? 'bg-primary-container text-on-primary-container'
                              : 'bg-surface-muted text-on-surface'
                          }`}
                        >
                          {log.ticketTypeName}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-mono text-mono-md text-on-surface-muted tabular-nums">
                        {log.scannedTimeText}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                            log.result === 'SUCCESS'
                              ? 'bg-success-container text-on-success-container'
                              : log.result === 'DUPLICATE'
                              ? 'bg-coral-container text-on-coral-container'
                              : 'bg-error-container text-on-error-container'
                          }`}
                        >
                          {log.result === 'SUCCESS'
                            ? 'Hợp lệ'
                            : log.result === 'DUPLICATE'
                            ? 'Đã quét trước đó'
                            : 'Không hợp lệ'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
