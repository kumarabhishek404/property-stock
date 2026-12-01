"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PropertyForm } from "@/components/PropertyForm";
import { ApiError, createProperty } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { CreatePropertyPayload, UpdatePropertyPayload } from "@/lib/types";

export default function NewPropertyPage() {
  const { token } = useAuth();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (
    payload: CreatePropertyPayload | UpdatePropertyPayload,
  ) => {
    if (!token) return;
    setSubmitting(true);
    setError(null);
    try {
      const created = await createProperty(
        payload as CreatePropertyPayload,
        token,
      );
      router.push(`/properties/${created.id}/edit`);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not create property. Please try again.",
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-ink/45">
            Properties
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
            Create property
          </h1>
        </div>
        <Link
          href="/properties"
          className="text-sm font-medium text-forest hover:text-mint"
        >
          Back to list
        </Link>
      </div>

      <div className="rounded-2xl border border-line bg-white/75 p-6 sm:p-8">
        <PropertyForm
          mode="create"
          submitting={submitting}
          error={error}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
