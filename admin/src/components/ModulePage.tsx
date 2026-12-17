import Link from "next/link";

type Props = {
  title: string;
  description: string;
  status?: "live" | "scaffolded";
  primaryHref?: string;
  primaryLabel?: string;
  children?: React.ReactNode;
};

export function ModulePage({
  title,
  description,
  status = "scaffolded",
  primaryHref,
  primaryLabel,
  children,
}: Props) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span
              className={`badge ${
                status === "live"
                  ? "bg-success/10 text-success"
                  : "bg-warning/15 text-warning"
              }`}
            >
              {status === "live" ? "Live data" : "Module scaffold"}
            </span>
          </div>
          <h1 className="page-title">{title}</h1>
          <p className="page-sub max-w-2xl">{description}</p>
        </div>
        {primaryHref && primaryLabel ? (
          <Link href={primaryHref} className="btn-primary">
            {primaryLabel}
          </Link>
        ) : null}
      </div>
      {children || (
        <div className="card px-6 py-14 text-center">
          <p className="text-lg font-extrabold text-ink">
            Operational workflows coming next
          </p>
          <p className="mx-auto mt-2 max-w-lg text-sm font-medium text-muted">
            This module is in the JWB admin navigation. Dedicated collections,
            RBAC and full CRUD will connect here — no fake approve/payment
            actions.
          </p>
        </div>
      )}
    </div>
  );
}
