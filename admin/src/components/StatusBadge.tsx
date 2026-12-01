import { titleCase } from "@/lib/format";
import type { PropertyStatus } from "@/lib/types";

const STYLES: Record<PropertyStatus, string> = {
  draft: "bg-sand text-ink/70 ring-line",
  listed: "bg-mint/15 text-forest ring-mint/30",
  fully_funded: "bg-copper/15 text-copper ring-copper/30",
  sold: "bg-ink/10 text-ink/70 ring-ink/15",
  archived: "bg-line/60 text-ink/50 ring-line",
};

export function StatusBadge({ status }: { status: PropertyStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${STYLES[status]}`}
    >
      {titleCase(status)}
    </span>
  );
}
