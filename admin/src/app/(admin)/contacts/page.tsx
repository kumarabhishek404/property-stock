"use client";

import { useEffect, useState } from "react";
import {
  convertContactToLead,
  getContacts,
  updateContact,
} from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { ContactRequest, ContactStatus } from "@/lib/types";
import { titleCase } from "@/lib/format";
import { Select } from "@/components/Select";
import { ErrorState, LoadingState } from "@/components/ui";

const STATUSES: ContactStatus[] = [
  "new",
  "open",
  "in_progress",
  "waiting",
  "resolved",
  "closed",
];

export default function ContactsPage() {
  const { token } = useAuth();
  const [items, setItems] = useState<ContactRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const statusOptions = STATUSES.map((s) => ({
    value: s,
    label: titleCase(s),
  }));

  const load = async () => {
    if (!token) return;
    setLoading(true);
    try {
      setItems(await getContacts(token));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load contacts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const setStatus = async (id: string, status: ContactStatus) => {
    if (!token) return;
    setBusyId(id);
    try {
      const updated = await updateContact(id, { status }, token);
      setItems((prev) => prev.map((c) => (c.id === id ? updated : c)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setBusyId(null);
    }
  };

  const convert = async (id: string) => {
    if (!token) return;
    setBusyId(id);
    try {
      const { contact } = await convertContactToLead(id, token);
      setItems((prev) => prev.map((c) => (c.id === id ? contact : c)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Convert failed");
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <LoadingState label="Loading contacts…" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-ink">
          Contact management
        </h1>
        <p className="mt-1 text-sm text-muted">
          Public website contact submissions — assign, resolve, or convert to CRM leads.
        </p>
      </div>

      {error ? <ErrorState message={error} /> : null}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-line bg-sand/50 text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Mobile</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Message</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-muted">
                    No contact requests yet. Submissions from the public contact form appear here.
                  </td>
                </tr>
              ) : (
                items.map((c) => (
                  <tr key={c.id} className="border-b border-line/70 last:border-0">
                    <td className="px-4 py-3 font-medium">{c.name}</td>
                    <td className="px-4 py-3">
                      <a href={`tel:${c.mobile}`} className="text-primary">
                        {c.mobile}
                      </a>
                    </td>
                    <td className="px-4 py-3">{titleCase(c.category)}</td>
                    <td className="max-w-[220px] truncate px-4 py-3 text-muted">
                      {c.message}
                    </td>
                    <td className="px-4 py-3">
                      <Select
                        aria-label={`Status for ${c.name}`}
                        value={c.status}
                        disabled={busyId === c.id}
                        onChange={(value) =>
                          void setStatus(c.id, value as ContactStatus)
                        }
                        options={statusOptions}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={busyId === c.id || Boolean(c.leadId)}
                        onClick={() => void convert(c.id)}
                        className="text-sm font-semibold text-primary disabled:opacity-40"
                      >
                        {c.leadId ? "Converted" : "Convert to lead"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
