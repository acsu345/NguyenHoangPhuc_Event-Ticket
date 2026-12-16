import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

interface QrCameraScannerProps {
  onScanSuccess: (decodedText: string) => void;
}

export const QrCameraScanner: React.FC<QrCameraScannerProps> = ({ onScanSuccess }) => {
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const lastScannedRef = useRef<{ code: string; at: number }>({ code: '', at: 0 });

  const stopCamera = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch {
        // Bỏ qua nếu camera đã dừng
      }
      scannerRef.current = null;
    }
    setCameraActive(false);
  };

  const startCamera = async () => {
    setCameraError('');
    try {
      const html5Qr = new Html5Qrcode('qr-reader-container');
      scannerRef.current = html5Qr;
      setCameraActive(true);
      await html5Qr.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          const now = Date.now();
          if (
            decodedText === lastScannedRef.current.code &&
            now - lastScannedRef.current.at < 2500
          ) {
            return;
          }
          lastScannedRef.current = { code: decodedText, at: now };
          onScanSuccess(decodedText);
        },
        () => {
          // Bỏ qua lỗi frame chưa thấy QR
        }
      );
    } catch {
      setCameraActive(false);
      setCameraError(
        'Không thể truy cập camera trình duyệt. Bạn có thể cấp quyền camera hoặc dùng ô nhập mã thủ công bên dưới.'
      );
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-center justify-between gap-2">
        <h2 className="font-headline text-title-lg text-on-surface">Camera quét mã</h2>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
            <span className="material-symbols-outlined text-label-md" aria-hidden="true">
              videocam
            </span>
            <span>{cameraActive ? 'Đang quét' : 'Sẵn sàng'}</span>
          </span>
          <button
            type="button"
            onClick={cameraActive ? stopCamera : startCamera}
            className="px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm hover:opacity-90"
          >
            {cameraActive ? 'Tắt camera' : 'Bật camera'}
          </button>
        </div>
      </header>

      <div className="relative aspect-square w-full bg-on-surface rounded-lg overflow-hidden flex items-center justify-center p-6">
        <div
          id="qr-reader-container"
          className={cameraActive ? 'w-full h-full' : 'hidden'}
        />

        {!cameraActive && (
          <div className="relative w-52 h-52 flex items-center justify-center">
            <span className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-primary rounded-tl-md" />
            <span className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-primary rounded-tr-md" />
            <span className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-primary rounded-bl-md" />
            <span className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-primary rounded-br-md" />
            <div className="flex flex-col items-center gap-2 text-center">
              <span
                className="material-symbols-outlined text-display-lg text-on-primary opacity-80"
                aria-hidden="true"
              >
                qr_code_scanner
              </span>
              <span className="font-label text-label-md text-on-primary opacity-90">
                Đưa mã QR vào giữa khung
              </span>
              <button
                type="button"
                onClick={startCamera}
                className="mt-2 px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover"
              >
                Kích hoạt Camera
              </button>
            </div>
          </div>
        )}
      </div>

      {cameraError && (
        <p className="font-body text-label-sm text-on-warning-container bg-warning-container px-3 py-2 rounded-md">
          {cameraError}
        </p>
      )}
    </div>
  );
};
