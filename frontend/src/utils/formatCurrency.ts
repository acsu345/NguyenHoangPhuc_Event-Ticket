export function formatCurrency(amount: number): string {
  if (amount === 0) {
    return 'Miễn phí';
  }
  return `${amount.toLocaleString('vi-VN')}đ`;
}

export function formatCurrencyNumeric(amount: number): string {
  if (amount === 0) {
    return '0đ';
  }
  return `${amount.toLocaleString('vi-VN')}đ`;
}
