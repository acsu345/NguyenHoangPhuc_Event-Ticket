import React, { useState } from 'react';

interface ManualCheckinInputProps {
  onVerify: (code: string) => Promise<void>;
  verifying?: boolean;
}

export const ManualCheckinInput: React.FC<ManualCheckinInputProps> = ({
  onVerify,
  verifying = false,
}) => {
  const [code, setCode] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    await onVerify(code.trim());
    setCode('');
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2">
      <input
        type="text"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        aria-label="Nhập mã vé thủ công"
        placeholder="Nhập mã vé (VD: 1Z-8492-VIP)"
        className="flex-1 px-3.5 py-2 rounded-md bg-surface border border-outline font-mono text-mono-md text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
      />
      <button
        type="submit"
        disabled={verifying}
        className="px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover disabled:opacity-60 transition-colors duration-state-change shrink-0"
      >
        {verifying ? 'Đang kiểm...' : 'Xác nhận'}
      </button>
    </form>
  );
};
