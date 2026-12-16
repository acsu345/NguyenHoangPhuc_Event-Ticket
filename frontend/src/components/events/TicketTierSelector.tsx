import React from 'react';
import { TicketType } from '@/types/event.types';
import { formatCurrencyNumeric } from '@/utils/formatCurrency';

interface TicketTierSelectorProps {
  tiers: TicketType[];
  quantities: Record<number, number>;
  onChangeQuantity: (tierId: number, nextQty: number) => void;
}

export const TicketTierSelector: React.FC<TicketTierSelectorProps> = ({
  tiers,
  quantities,
  onChangeQuantity,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
      {tiers.map((tier) => {
        const qty = quantities[tier.id] || 0;
        const isSelected = qty > 0;
        const maxAllowed = Math.min(tier.maxPerOrder, tier.remainingQuantity);
        const isVip = tier.name.toLowerCase().includes('vip');
        const isFree = tier.price === 0;

        let badgeClass = 'bg-success-container text-on-success-container';
        if (tier.badgeText?.toLowerCase().includes('tiết kiệm') || tier.badgeText?.toLowerCase().includes('sắp hết')) {
          badgeClass = 'bg-coral-container text-on-coral-container';
        } else if (isVip) {
          badgeClass = 'bg-warning-container text-on-warning-container';
        }

        return (
          <article
            key={tier.id}
            className={`bg-surface-card rounded-lg p-5 shadow-sm flex flex-col justify-between gap-5 transition-colors duration-state-change ${
              isSelected ? 'border-2 border-primary' : 'border border-outline'
            }`}
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-title text-title-lg text-on-surface">{tier.name}</h3>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${badgeClass}`}
                >
                  {tier.remainingQuantity === 0 ? 'Hết vé' : tier.badgeText || `Còn ${tier.remainingQuantity}`}
                </span>
              </div>
              <p className="font-body text-body-md text-on-surface-muted">{tier.description}</p>
            </div>

            <div className="pt-4 border-t border-outline flex items-center justify-between gap-3">
              <div className="flex flex-col">
                <span
                  className={`font-headline text-headline-md tabular-nums ${
                    isFree
                      ? 'text-on-success-container'
                      : isSelected
                      ? 'text-primary'
                      : 'text-on-surface'
                  }`}
                >
                  {formatCurrencyNumeric(tier.price)}
                </span>
                <span className="font-label text-label-sm text-on-surface-muted">
                  Tối đa {maxAllowed} vé/đơn
                </span>
              </div>

              <div className="inline-flex items-center border border-outline rounded-full bg-surface p-0.5">
                <button
                  type="button"
                  disabled={qty <= 0}
                  onClick={() => onChangeQuantity(tier.id, Math.max(0, qty - 1))}
                  aria-label={`Giảm số lượng vé ${tier.name}`}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface hover:bg-surface-card disabled:opacity-40 transition-colors duration-state-change"
                >
                  −
                </button>
                <span className="w-8 text-center font-mono text-mono-md text-on-surface tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  disabled={qty >= maxAllowed}
                  onClick={() => onChangeQuantity(tier.id, Math.min(maxAllowed, qty + 1))}
                  aria-label={`Tăng số lượng vé ${tier.name}`}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface hover:bg-surface-card disabled:opacity-40 transition-colors duration-state-change"
                >
                  +
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
};
