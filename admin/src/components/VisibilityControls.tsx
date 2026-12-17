"use client";

import { useState } from "react";
import { updateProperty } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Property } from "@/lib/types";

const TOGGLES: Array<{ key: string; label: string }> = [
  { key: "showPhotos", label: "Show property photos" },
  { key: "showOwnerName", label: "Show owner name" },
  { key: "showContactNumber", label: "Show contact number" },
  { key: "showExactLocation", label: "Show exact GPS location" },
  { key: "showApproximateLocation", label: "Show approximate locality only" },
  { key: "showPrice", label: "Show price" },
  { key: "showMeasurements", label: "Show measurements" },
  { key: "showVideos", label: "Show videos" },
  { key: "showDescription", label: "Show description" },
  { key: "showDocuments", label: "Show documents (always private by default)" },
  { key: "enableEnquiry", label: "Enable enquiry button" },
  { key: "enableContact", label: "Enable contact button" },
];

const DEFAULTS: Record<string, boolean> = {
  showPhotos: true,
  showOwnerName: false,
  showContactNumber: false,
  showExactLocation: false,
  showApproximateLocation: true,
  showPrice: true,
  showMeasurements: true,
  showVideos: true,
  showDescription: true,
  showDocuments: false,
  enableEnquiry: true,
  enableContact: true,
};

export function VisibilityControls({
  property,
  onSaved,
}: {
  property: Property;
  onSaved: (p: Property) => void;
}) {
  const { token } = useAuth();
  const [values, setValues] = useState<Record<string, boolean>>({
    ...DEFAULTS,
    ...(property.visibility || {}),
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const save = async () => {
    if (!token) return;
    setSaving(true);
    setMessage(null);
    try {
      // Documents must never be publicly exposed regardless of toggle abuse
      const visibility = { ...values, showDocuments: false };
      const updated = await updateProperty(property.id, { visibility }, token);
      onSaved(updated);
      setValues({ ...DEFAULTS, ...(updated.visibility || visibility) });
      setMessage("Visibility settings saved. Documents remain private.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card space-y-4 p-6">
      <div>
        <h2 className="font-display text-xl font-bold text-ink">
          Public visibility controls
        </h2>
        <p className="mt-1 text-sm text-muted">
          Control exactly what customers see. Ownership documents stay private.
        </p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {TOGGLES.map((t) => (
          <label
            key={t.key}
            className="flex items-center gap-3 rounded-md border border-line bg-sand/30 px-3 py-2.5 text-sm"
          >
            <input
              type="checkbox"
              checked={Boolean(values[t.key])}
              disabled={t.key === "showDocuments"}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, [t.key]: e.target.checked }))
              }
            />
            <span>{t.label}</span>
          </label>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn-primary" disabled={saving} onClick={() => void save()}>
          {saving ? "Saving…" : "Save visibility"}
        </button>
        {message ? <p className="text-sm text-muted">{message}</p> : null}
      </div>
    </div>
  );
}
