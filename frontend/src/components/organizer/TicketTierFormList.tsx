import React from 'react';
import { TicketType } from '@/types/event.types';

export type EditableTier = Omit<TicketType, 'eventId'>;

interface TicketTierFormListProps {
  tiers: EditableTier[];
  onChange: (next: EditableTier[]) => void;
}

export const TicketTierFormList: React.FC<TicketTierFormListProps> = ({ tiers, onChange }) => {
  const handleUpdate = (index: number, patch: Partial<EditableTier>) => {
    const next = tiers.map((t, idx) => (idx === index ? { ...t, ...patch } : t));
    onChange(next);
  };

  const handleAdd = () => {
    onChange([
      ...tiers,
      {
        id: Date.now(),
        name: 'Standard',
        description: 'Vé tiêu chuẩn tham dự toàn bộ chương trình.',
        price: 350000,
        totalQuantity: 100,
        remainingQuantity: 100,
        maxPerOrder: 5,
        badgeText: 'Còn vé',
      },
    ]);
  };

  const handleRemove = (index: number) => {
    if (tiers.length <= 1) return;
    onChange(tiers.filter((_, idx) => idx !== index));
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-headline text-title-lg text-on-surface">Cấu hình hạng vé động</h3>
          <p className="font-body text-body-md text-on-surface-muted">
            Thiết lập giá vé, tổng số lượng phát hành và giới hạn mỗi đơn.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-primary-container text-on-primary-container font-label text-label-md hover:opacity-90"
        >
          <span className="material-symbols-outlined text-title-md">add</span>
          <span>Thêm hạng vé</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tiers.map((tier, idx) => (
          <div
            key={tier.id}
            className="bg-surface border border-outline rounded-lg p-4 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-sm text-primary">Hạng vé #{idx + 1}</span>
              {tiers.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  className="text-on-surface-muted hover:text-error font-label text-label-sm"
                >
                  Xóa
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="font-label text-label-sm text-on-surface-muted">Tên hạng vé</label>
                <input
                  type="text"
                  required
                  value={tier.name}
                  onChange={(e) => handleUpdate(idx, { name: e.target.value })}
                  placeholder="Early Bird / VIP"
                  className="px-3 py-2 rounded-md bg-surface-card border border-outline font-body text-body-md"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-label text-label-sm text-on-surface-muted">Giá vé (VNĐ)</label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  required
                  value={tier.price}
                  onChange={(e) => handleUpdate(idx, { price: Number(e.target.value) })}
                  className="px-3 py-2 rounded-md bg-surface-card border border-outline font-mono text-mono-md"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-label text-label-sm text-on-surface-muted">
                  Tổng phát hành
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={tier.totalQuantity}
                  onChange={(e) => {
                    const total = Math.max(1, Number(e.target.value));
                    handleUpdate(idx, { totalQuantity: total, remainingQuantity: total });
                  }}
                  className="px-3 py-2 rounded-md bg-surface-card border border-outline font-mono text-mono-md"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-label text-label-sm text-on-surface-muted">
                  Giới hạn / đơn
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  required
                  value={tier.maxPerOrder}
                  onChange={(e) => handleUpdate(idx, { maxPerOrder: Math.max(1, Number(e.target.value)) })}
                  className="px-3 py-2 rounded-md bg-surface-card border border-outline font-mono text-mono-md"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-label text-label-sm text-on-surface-muted">Mô tả quyền lợi</label>
              <input
                type="text"
                value={tier.description}
                onChange={(e) => handleUpdate(idx, { description: e.target.value })}
                className="px-3 py-2 rounded-md bg-surface-card border border-outline font-body text-body-md"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
