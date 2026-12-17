"use client";

type Slice = {
  key: string;
  label: string;
  count: number;
  value?: number;
};

const PALETTE = [
  "#064a28",
  "#16834a",
  "#e7b934",
  "#2879c7",
  "#b06d12",
  "#5f6b63",
  "#0a5c32",
  "#dc4545",
];

function colorAt(index: number) {
  return PALETTE[index % PALETTE.length];
}

export function TrendChart({
  data,
  primaryKey = "listings",
  secondaryKey,
  primaryLabel = "Listings",
  secondaryLabel = "Leads",
  height = 260,
}: {
  data: Array<Record<string, string | number>>;
  primaryKey?: string;
  secondaryKey?: string;
  primaryLabel?: string;
  secondaryLabel?: string;
  height?: number;
}) {
  if (!data.length) {
    return <EmptyChart label="No trend data in this range" />;
  }

  const primary = data.map((d) => Number(d[primaryKey]) || 0);
  const secondary = secondaryKey
    ? data.map((d) => Number(d[secondaryKey]) || 0)
    : [];
  const max = Math.max(...primary, ...secondary, 1);
  const pad = { top: 28, right: 16, bottom: 36, left: 36 };
  const width = Math.max(360, data.length * 72);
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const slot = innerW / data.length;
  const barW = Math.min(28, slot * 0.34);

  return (
    <div className="w-full">
      <div className="mb-3 flex flex-wrap items-center gap-4 text-xs font-bold">
        <span className="inline-flex items-center gap-1.5 text-ink">
          <span className="h-2.5 w-2.5 rounded-sm bg-primary" />
          {primaryLabel}
        </span>
        {secondaryKey ? (
          <span className="inline-flex items-center gap-1.5 text-ink">
            <span className="h-2.5 w-2.5 rounded-sm bg-gold" />
            {secondaryLabel}
          </span>
        ) : null}
      </div>
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full min-w-[320px]"
          role="img"
          aria-label="Trend chart"
        >
          <defs>
            <linearGradient id="barPrimary" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0a5c32" />
              <stop offset="100%" stopColor="#064a28" />
            </linearGradient>
            <linearGradient id="barSecondary" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f0c84a" />
              <stop offset="100%" stopColor="#e7b934" />
            </linearGradient>
          </defs>

          {[0, 0.25, 0.5, 0.75, 1].map((step) => {
            const y = pad.top + innerH * (1 - step);
            return (
              <g key={step}>
                <line
                  x1={pad.left}
                  x2={width - pad.right}
                  y1={y}
                  y2={y}
                  stroke="#e8ede8"
                  strokeWidth="1"
                />
                <text
                  x={pad.left - 8}
                  y={y + 3}
                  textAnchor="end"
                  fill="#5f6b63"
                  fontSize="10"
                  fontWeight="600"
                >
                  {Math.round(max * step)}
                </text>
              </g>
            );
          })}

          {data.map((item, index) => {
            const p = primary[index];
            const s = secondary[index] || 0;
            const cx = pad.left + slot * index + slot / 2;
            const pH = Math.max((p / max) * innerH, p > 0 ? 4 : 0);
            const sH = Math.max((s / max) * innerH, s > 0 ? 4 : 0);
            const pX = secondaryKey ? cx - barW - 3 : cx - barW / 2;
            const sX = cx + 3;

            return (
              <g key={String(item.key || index)}>
                <rect
                  x={pX}
                  y={pad.top + innerH - pH}
                  width={barW}
                  height={pH || 0}
                  rx="5"
                  fill="url(#barPrimary)"
                />
                {secondaryKey ? (
                  <rect
                    x={sX}
                    y={pad.top + innerH - sH}
                    width={barW}
                    height={sH || 0}
                    rx="5"
                    fill="url(#barSecondary)"
                  />
                ) : null}
                {p > 0 ? (
                  <text
                    x={pX + barW / 2}
                    y={pad.top + innerH - pH - 6}
                    textAnchor="middle"
                    fill="#142019"
                    fontSize="10"
                    fontWeight="800"
                  >
                    {p}
                  </text>
                ) : null}
                <text
                  x={cx}
                  y={height - 12}
                  textAnchor="middle"
                  fill="#5f6b63"
                  fontSize="11"
                  fontWeight="700"
                >
                  {String(item.label)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

/** @deprecated use TrendChart */
export function BarChart(props: {
  data: Array<Record<string, string | number>>;
  valueKey?: string;
  height?: number;
}) {
  return (
    <TrendChart
      data={props.data}
      primaryKey={props.valueKey || "count"}
      height={props.height}
    />
  );
}

export function DonutChart({
  data,
  size = 168,
}: {
  data: Slice[];
  size?: number;
}) {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  if (!total) return <EmptyChart label="No distribution data yet" />;

  const radius = 58;
  const stroke = 20;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <svg
        width={size}
        height={size}
        viewBox="0 0 168 168"
        className="shrink-0"
        aria-hidden
      >
        <circle
          cx="84"
          cy="84"
          r={radius}
          fill="none"
          stroke="#eef1ea"
          strokeWidth={stroke}
        />
        {data.map((item, index) => {
          const length = (item.count / total) * circumference;
          const node = (
            <circle
              key={item.key}
              cx="84"
              cy="84"
              r={radius}
              fill="none"
              stroke={colorAt(index)}
              strokeWidth={stroke}
              strokeDasharray={`${length} ${circumference - length}`}
              strokeDashoffset={-offset}
              transform="rotate(-90 84 84)"
            />
          );
          offset += length;
          return node;
        })}
        <text
          x="84"
          y="80"
          textAnchor="middle"
          fill="#142019"
          fontSize="22"
          fontWeight="800"
        >
          {total}
        </text>
        <text
          x="84"
          y="98"
          textAnchor="middle"
          fill="#5f6b63"
          fontSize="10"
          fontWeight="700"
        >
          TOTAL
        </text>
      </svg>
      <ul className="w-full space-y-2.5">
        {data.map((item, index) => (
          <li
            key={item.key}
            className="flex items-center justify-between gap-3 text-sm"
          >
            <span className="inline-flex min-w-0 items-center gap-2.5">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ background: colorAt(index) }}
              />
              <span className="truncate font-semibold text-ink">{item.label}</span>
            </span>
            <span className="shrink-0 tabular-nums font-extrabold text-ink">
              {item.count}
              <span className="ml-1 text-[11px] font-semibold text-muted">
                {Math.round((item.count / total) * 100)}%
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HorizontalBars({
  data,
  valueKey = "count",
  formatValue,
}: {
  data: Slice[];
  valueKey?: "count" | "value";
  formatValue?: (value: number) => string;
}) {
  if (!data.length) return <EmptyChart label="No breakdown data yet" />;
  const values = data.map((d) => Number(d[valueKey]) || 0);
  const max = Math.max(...values, 1);

  return (
    <ul className="space-y-3.5">
      {data.map((item, index) => {
        const value = Number(item[valueKey]) || 0;
        const width = Math.max(6, Math.round((value / max) * 100));
        return (
          <li key={item.key}>
            <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
              <span className="truncate font-semibold text-ink">{item.label}</span>
              <span className="shrink-0 tabular-nums text-xs font-bold text-muted">
                {formatValue ? formatValue(value) : value}
                {valueKey === "value" ? (
                  <span className="ml-1 font-semibold text-muted/70">
                    · {item.count}
                  </span>
                ) : null}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[#eef1ea]">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${width}%`,
                  background: `linear-gradient(90deg, ${colorAt(index)}, ${colorAt(index)}cc)`,
                }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function EmptyChart({ label }: { label: string }) {
  return (
    <div className="flex min-h-[200px] items-center justify-center rounded-lg border border-dashed border-line bg-[#f7f8f2]/60 px-4 text-center text-sm font-medium text-muted">
      {label}
    </div>
  );
}
