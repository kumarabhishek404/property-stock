export function toNumber(value: string | number | null | undefined): number {
  if (value === null || value === undefined || value === "") return 0;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function formatINR(
  value: string | number | null | undefined,
  options?: { compact?: boolean; fractionDigits?: number },
): string {
  const amount = toNumber(value);
  if (options?.compact) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      notation: "compact",
      maximumFractionDigits: 2,
    }).format(amount);
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: options?.fractionDigits ?? 0,
    minimumFractionDigits: options?.fractionDigits ?? 0,
  }).format(amount);
}

export function formatPercent(
  value: string | number | null | undefined,
  digits = 2,
): string {
  const n = toNumber(value);
  return `${n.toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  })}%`;
}

export function formatNumber(
  value: string | number | null | undefined,
  digits = 0,
): string {
  return toNumber(value).toLocaleString("en-IN", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  });
}

export function ownershipPreview(
  amount: string | number,
  totalValue: string | number,
): number {
  const total = toNumber(totalValue);
  if (total <= 0) return 0;
  return (toNumber(amount) / total) * 100;
}

export function titleCase(value: string): string {
  return value
    .split("_")
    .join(" ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
