export function formatINR(value: string | number | null | undefined): string {
  const num = Number(value ?? 0);
  if (Number.isNaN(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatINRPrecise(
  value: string | number | null | undefined,
): string {
  const num = Number(value ?? 0);
  if (Number.isNaN(num)) return '₹0.00';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatPercent(
  value: string | number | null | undefined,
  digits = 2,
): string {
  const num = Number(value ?? 0);
  if (Number.isNaN(num)) return '0%';
  return `${num.toFixed(digits)}%`;
}

export function formatOwnership(
  value: string | number | null | undefined,
): string {
  const num = Number(value ?? 0);
  if (Number.isNaN(num)) return '0%';
  if (num < 0.01) return `${num.toFixed(4)}%`;
  return `${num.toFixed(2)}%`;
}

export function titleCase(value: string): string {
  return value
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function formatNumber(value: string | number | null | undefined): string {
  const num = Number(value ?? 0);
  if (Number.isNaN(num)) return '0';
  return new Intl.NumberFormat('en-IN').format(num);
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return '—';
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function fundedPercent(
  totalValue: string | number,
  availableValue: string | number,
): number {
  const total = Number(totalValue);
  const available = Number(availableValue);
  if (!total || Number.isNaN(total)) return 0;
  const funded = ((total - available) / total) * 100;
  return Math.max(0, Math.min(100, funded));
}
