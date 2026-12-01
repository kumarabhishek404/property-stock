"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ApiError,
  approveListingRequest,
  getListingRequests,
  rejectListingRequest,
} from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatCurrency, titleCase } from "@/lib/format";
import type { ListingRequest } from "@/lib/types";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Motion";
import { ErrorState, LoadingState } from "@/components/ui";

export default function ListingRequestsPage() {
  const { token } = useAuth();
  const [requests, setRequests] = useState<ListingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getListingRequests(token);
      setRequests(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load requests");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  async function onApprove(id: string) {
    if (!token) return;
    setBusyId(id);
    setMessage(null);
    try {
      await approveListingRequest(id, token, notes[id] || undefined);
      setMessage("Request approved and property listed.");
      await load();
    } catch (err) {
      setMessage(err instanceof ApiError ? err.message : "Approve failed");
    } finally {
      setBusyId(null);
    }
  }

  async function onReject(id: string) {
    if (!token) return;
    setBusyId(id);
    setMessage(null);
    try {
      await rejectListingRequest(
        id,
        token,
        notes[id] || "Does not meet listing guidelines",
      );
      setMessage("Request rejected.");
      await load();
    } catch (err) {
      setMessage(err instanceof ApiError ? err.message : "Reject failed");
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <LoadingState label="Loading listing requests…" />;
  if (error) return <ErrorState message={error} />;

  const pending = requests.filter((r) => r.status === "pending");
  const others = requests.filter((r) => r.status !== "pending");

  return (
    <div className="space-y-8">
      <Reveal>
        <p className="text-xs uppercase tracking-[0.16em] text-ink/45">
          Moderation
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-ink">
          Listing requests
        </h1>
        <p className="mt-2 text-sm text-ink/60">
          Users submit requests. Only admins can approve and publish listings.
        </p>
      </Reveal>

      {message ? (
        <p className="rounded-xl border border-line bg-sand/60 px-4 py-3 text-sm text-ink">
          {message}
        </p>
      ) : null}

      <section className="space-y-4">
        <Reveal>
          <h2 className="font-display text-xl font-semibold text-ink">
            Pending ({pending.length})
          </h2>
        </Reveal>
        {pending.length === 0 ? (
          <p className="text-sm text-ink/55">No pending requests.</p>
        ) : (
          <Stagger className="space-y-4">
            {pending.map((request) => (
              <StaggerItem key={request.id}>
                <RequestCard
                  request={request}
                  note={notes[request.id] || ""}
                  busy={busyId === request.id}
                  onNoteChange={(value) =>
                    setNotes((prev) => ({ ...prev, [request.id]: value }))
                  }
                  onApprove={() => onApprove(request.id)}
                  onReject={() => onReject(request.id)}
                />
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </section>

      <section className="space-y-4">
        <Reveal>
          <h2 className="font-display text-xl font-semibold text-ink">
            Reviewed ({others.length})
          </h2>
        </Reveal>
        {others.length === 0 ? (
          <p className="text-sm text-ink/55">No reviewed requests yet.</p>
        ) : (
          <Stagger className="space-y-4">
            {others.map((request) => (
              <StaggerItem key={request.id}>
                <article className="rounded-2xl border border-line bg-white/80 p-5 transition hover:border-mint/35">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/45">
                        {titleCase(request.status)}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-semibold text-ink">
                        {request.title}
                      </h3>
                      <p className="mt-1 text-sm text-ink/55">
                        {request.requestedBy?.name} · {request.city}
                      </p>
                    </div>
                    {request.propertyId ? (
                      <Link
                        href={`/properties/${request.propertyId}/edit`}
                        className="text-sm font-semibold text-forest hover:text-mint"
                      >
                        Open property →
                      </Link>
                    ) : null}
                  </div>
                  {request.adminNote ? (
                    <p className="mt-3 text-sm text-ink/60">
                      Note: {request.adminNote}
                    </p>
                  ) : null}
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </section>
    </div>
  );
}

function RequestCard({
  request,
  note,
  busy,
  onNoteChange,
  onApprove,
  onReject,
}: {
  request: ListingRequest;
  note: string;
  busy: boolean;
  onNoteChange: (value: string) => void;
  onApprove: () => void;
  onReject: () => void;
}) {
  return (
    <article className="rounded-2xl border border-line bg-white/80 p-5 shadow-[0_16px_40px_-34px_rgba(11,46,43,0.45)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-semibold text-ink">
            {request.title}
          </h3>
          <p className="mt-1 text-sm text-ink/55">
            Requested by {request.requestedBy?.name || "User"} ·{" "}
            {request.requestedBy?.email}
          </p>
        </div>
        <p className="rounded-full bg-sand px-3 py-1 text-xs font-semibold uppercase tracking-wide text-ink/70">
          Pending
        </p>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-ink/70">
        {request.description}
      </p>

      <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
        <Meta label="Type" value={titleCase(request.type)} />
        <Meta label="Location" value={`${request.city}, ${request.state}`} />
        <Meta label="Total value" value={formatCurrency(request.totalValue)} />
        <Meta label="Min invest" value={formatCurrency(request.minInvestment)} />
        <Meta
          label="Expected return"
          value={`${Number(request.expectedReturnPercent).toFixed(2)}%`}
        />
        <Meta label="Address" value={request.address} />
      </div>

      {request.images && request.images.length > 0 ? (
        <div className="mt-4 flex gap-2 overflow-x-auto">
          {request.images.slice(0, 4).map((src) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={src}
              src={src}
              alt=""
              className="h-20 w-28 shrink-0 rounded-lg object-cover"
            />
          ))}
        </div>
      ) : null}

      <label className="mt-5 block">
        <span className="mb-1.5 block text-sm font-medium text-ink/70">
          Admin note (optional)
        </span>
        <input
          className="field"
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          placeholder="Visible to the user after review"
        />
      </label>

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={onApprove}
          className="rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-ink disabled:opacity-60"
        >
          {busy ? "Working…" : "Approve & list"}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onReject}
          className="rounded-xl border border-copper px-4 py-2.5 text-sm font-semibold text-copper transition hover:bg-copper hover:text-cream disabled:opacity-60"
        >
          Reject
        </button>
      </div>
    </article>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-ink/40">{label}</p>
      <p className="mt-1 font-medium text-ink">{value}</p>
    </div>
  );
}
