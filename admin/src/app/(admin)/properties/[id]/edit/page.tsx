"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { PropertyForm } from "@/components/PropertyForm";
import { VisibilityControls } from "@/components/VisibilityControls";
import {
  ApiError,
  deleteProperty,
  getProperty,
  updateProperty,
} from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type {
  CreatePropertyPayload,
  Property,
  UpdatePropertyPayload,
} from "@/lib/types";
import { ErrorState, LoadingState } from "@/components/ui";

export default function EditPropertyPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { token } = useAuth();
  const router = useRouter();

  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    getProperty(id, token)
      .then((data) => {
        if (!cancelled) setProperty(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : "Failed to load property",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, token]);

  const handleSubmit = async (
    payload: CreatePropertyPayload | UpdatePropertyPayload,
  ) => {
    if (!token || !id) return;
    setSubmitting(true);
    setError(null);
    try {
      const updated = await updateProperty(
        id,
        payload as UpdatePropertyPayload,
        token,
      );
      setProperty(updated);
      setSubmitting(false);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not save changes. Please try again.",
      );
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!token || !property) return;
    const ok = window.confirm(
      `Delete “${property.title}”? This cannot be undone.`,
    );
    if (!ok) return;
    try {
      await deleteProperty(property.id, token);
      router.push("/properties");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  };

  if (loading) return <LoadingState label="Loading property…" />;
  if (loadError || !property) {
    return <ErrorState message={loadError || "Property not found"} />;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-ink/45">
            Edit property
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
            {property.title}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/properties"
            className="text-sm font-medium text-forest hover:text-mint"
          >
            Back to list
          </Link>
          <button
            type="button"
            onClick={handleDelete}
            className="rounded-lg border border-copper/35 px-3 py-1.5 text-sm font-medium text-copper transition hover:bg-copper/10"
          >
            Delete
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-line bg-white/75 p-6 sm:p-8">
        <PropertyForm
          mode="edit"
          initial={property}
          submitting={submitting}
          error={error}
          onSubmit={handleSubmit}
        />
      </div>

      <VisibilityControls
        property={property}
        onSaved={(updated) => setProperty(updated)}
      />
    </div>
  );
}
