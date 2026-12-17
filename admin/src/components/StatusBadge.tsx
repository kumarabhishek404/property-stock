import { titleCase } from "@/lib/format";
import type { PropertyStatus } from "@/lib/types";

const STYLES: Record<PropertyStatus, string> = {
  draft: "bg-sand text-muted ring-line",
  listed: "bg-success/12 text-success ring-success/25",
  fully_funded: "bg-gold/20 text-[#8a6a10] ring-gold/35",
  sold: "bg-ink/8 text-ink/65 ring-ink/10",
  archived: "bg-line/70 text-muted ring-line",
};

export function StatusBadge({ status }: { status: PropertyStatus }) {
  return (
    <span
      className={`badge inline-flex items-center ring-1 ring-inset ${STYLES[status]}`}
    >
      {titleCase(status)}
    </span>
  );
}
