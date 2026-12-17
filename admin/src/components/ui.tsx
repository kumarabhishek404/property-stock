"use client";

import { LoadingBlock } from "@/components/motion/Motion";

export function LoadingState({ label }: { label: string }) {
  return <LoadingBlock label={label} />;
}

export function ErrorState({ message }: { message: string }) {
  const cleaned = message
    .replace(/<!DOCTYPE[\s\S]*$/i, "")
    .replace(/Cannot GET\s+/i, "API not found: ")
    .trim()
    .slice(0, 280);

  return (
    <div className="rounded-lg border border-danger/25 bg-danger/5 px-5 py-4 text-sm text-ink">
      <p className="font-semibold text-danger">Something went wrong</p>
      <p className="mt-1 text-muted">{cleaned || message}</p>
      <p className="mt-2 text-xs text-muted">
        If you opened admin via a LAN IP (e.g. 192.168.x.x), hard-refresh after
        restarting the local API on port 3001.
      </p>
    </div>
  );
}

type PaginationProps = {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
};

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  const from = total === 0 ? 0 : (current - 1) * pageSize + 1;
  const to = Math.min(current * pageSize, total);

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) =>
      p === 1 ||
      p === totalPages ||
      Math.abs(p - current) <= 1,
  );

  const withEllipsis: Array<number | "…"> = [];
  pages.forEach((p, index) => {
    if (index > 0 && p - pages[index - 1] > 1) withEllipsis.push("…");
    withEllipsis.push(p);
  });

  return (
    <div className="flex flex-col gap-3 border-t border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted">
        Showing{" "}
        <span className="font-semibold text-ink">
          {from}–{to}
        </span>{" "}
        of <span className="font-semibold text-ink">{total}</span>
      </p>
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          className="table-action table-action-neutral"
          disabled={current <= 1}
          onClick={() => onPageChange(current - 1)}
        >
          Previous
        </button>
        {withEllipsis.map((item, index) =>
          item === "…" ? (
            <span
              key={`ellipsis-${index}`}
              className="px-1 text-sm text-muted"
            >
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              className={`table-action ${
                item === current
                  ? "table-action-primary !bg-primary !text-[#f7f8f2]"
                  : "table-action-neutral"
              }`}
            >
              {item}
            </button>
          ),
        )}
        <button
          type="button"
          className="table-action table-action-neutral"
          disabled={current >= totalPages}
          onClick={() => onPageChange(current + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
