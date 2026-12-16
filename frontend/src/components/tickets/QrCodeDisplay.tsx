import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

interface QrCodeDisplayProps {
  value: string;
  size?: number;
  dimmed?: boolean;
}

export const QrCodeDisplay: React.FC<QrCodeDisplayProps> = ({
  value,
  size = 124,
  dimmed = false,
}) => {
  return (
    <div className="p-2.5 bg-surface-card border border-outline rounded-lg shadow-sm inline-flex">
      <QRCodeSVG
        value={value}
        size={size}
        level="M"
        fgColor={dimmed ? '#627188' : '#1E293B'}
        bgColor="#FFFFFF"
      />
    </div>
  );
};
