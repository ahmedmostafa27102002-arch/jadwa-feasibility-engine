export function fmtNum(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return 'غير محقق';
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function fmtPct(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) return '—';
  return `${fmtNum(value, decimals)}%`;
}

export function fmtMoney(value: number, currency = 'ج.م', decimals = 0): string {
  if (!Number.isFinite(value)) return 'غير محقق';
  const sign = value < 0 ? '-' : '';
  return `${sign}${fmtNum(Math.abs(value), decimals)} ${currency}`;
}
