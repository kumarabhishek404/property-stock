"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  LoadingBlock,
  Stagger,
  StaggerItem,
} from "@/components/motion/Motion";
import { api, ApiError } from "@/lib/api";
import { formatINR, titleCase } from "@/lib/format";

type ListingRequest = {
  id: string;
  title: string;
  city: string;
  state: string;
  totalValue: string;
  status: "pending" | "approved" | "rejected";
  adminNote?: string;
  propertyId?: string;
  createdAt: string;
};

export default function MyListingRequestsPage() {
  const [requests, setRequests] = useState<ListingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api<ListingRequest[]>("/listing-requests/mine");
      setRequests(data);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load requests",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mint">
            Your submissions
          </p>
          <h1 className="mt-2 font-heading text-3xl font-semibold text-ink">
            Listing requests
          </h1>
          <p className="mt-2 text-sm text-ink/65">
            Track approval status. Only admins can publish properties live.
          </p>
        </div>
        <Link href="/dashboard/list-property" className="btn-primary">
          Request new listing
        </Link>
      </div>

      {loading ? (
        <LoadingBlock label="Loading requests…" />
      ) : error ? (
        <p className="mt-8 rounded-xl border border-copper/40 bg-copper/10 px-4 py-3 text-sm">
          {error}
        </p>
      ) : requests.length === 0 ? (
        <div className="surface-panel mt-8 px-5 py-8 text-sm text-ink/65">
          No listing requests yet.{" "}
          <Link href="/dashboard/list-property" className="font-medium text-forest">
            Submit your first property
          </Link>{" "}
          for admin review.
        </div>
      ) : (
        <Stagger className="mt-8 space-y-4">
          {requests.map((request) => (
            <StaggerItem key={request.id}>
              <article className="surface-panel p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-heading text-lg font-semibold text-ink">
                      {request.title}
                    </h2>
                    <p className="mt-1 text-sm text-ink/55">
                      {request.city}, {request.state} ·{" "}
                      {formatINR(request.totalValue)}
                    </p>
                  </div>
                  <StatusPill status={request.status} />
                </div>

                {request.adminNote ? (
                  <p className="mt-3 rounded-lg bg-sand/70 px-3 py-2 text-sm text-ink/70">
                    Admin note: {request.adminNote}
                  </p>
                ) : null}

                <div className="mt-4 flex flex-wrap gap-3 text-sm">
                  {request.status === "approved" && request.propertyId ? (
                    <Link
                      href={`/properties/${request.propertyId}`}
                      className="font-semibold text-forest hover:text-mint"
                    >
                      View live listing →
                    </Link>
                  ) : (
                    <span className="text-ink/50">
                      Submitted{" "}
                      {new Date(request.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  )}
                </div>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </div>
  );
}

function StatusPill({ status }: { status: ListingRequest["status"] }) {
  const styles =
    status === "approved"
      ? "bg-mint/15 text-mint"
      : status === "rejected"
        ? "bg-copper/15 text-copper"
        : "bg-sand text-ink/70";
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${styles}`}>
      {titleCase(status)}
    </span>
  );
}
