"use client";

import { FormEvent, useEffect, useState } from "react";
import { createLead, getLeads, updateLead } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Lead, LeadStatus } from "@/lib/types";
import { titleCase } from "@/lib/format";
import { Select } from "@/components/Select";
import { ErrorState, LoadingState } from "@/components/ui";

const ENQUIRY_OPTIONS = [
  { value: "buy", label: "Buy" },
  { value: "sell", label: "Sell" },
  { value: "rent", label: "Rent" },
  { value: "construction", label: "Construction" },
  { value: "legal", label: "Legal" },
  { value: "pms", label: "PMS" },
  { value: "pss", label: "PSS" },
  { value: "associate", label: "Associate" },
];

const PIPELINE: LeadStatus[] = [
  "new",
  "contact_pending",
  "contacted",
  "interested",
  "site_visit",
  "negotiation",
  "converted",
  "not_interested",
  "lost",
  "closed",
];

export default function LeadsPage() {
  const { token } = useAuth();
  const [items, setItems] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<"table" | "kanban">("table");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [enquiryType, setEnquiryType] = useState("buy");
  const statusOptions = PIPELINE.map((s) => ({
    value: s,
    label: titleCase(s),
  }));

  const load = async () => {
    if (!token) return;
    setLoading(true);
    try {
      setItems(await getLeads(token));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load leads");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const onCreate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!token) return;
    const form = new FormData(e.currentTarget);
    try {
      const lead = await createLead(
        {
          name: String(form.get("name") || ""),
          phone: String(form.get("phone") || ""),
          email: String(form.get("email") || "") || undefined,
          enquiryType: String(form.get("enquiryType") || "general"),
          location: String(form.get("location") || "") || undefined,
          source: "admin",
        },
        token,
      );
      setItems((prev) => [lead, ...prev]);
      e.currentTarget.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Create failed");
    }
  };

  const setStatus = async (id: string, status: LeadStatus) => {
    if (!token) return;
    setBusyId(id);
    try {
      const updated = await updateLead(id, { status }, token);
      setItems((prev) => prev.map((l) => (l.id === id ? updated : l)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <LoadingState label="Loading leads…" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-ink">
            Lead CRM
          </h1>
          <p className="mt-1 text-sm text-muted">
            Pipeline for buy/sell/rent/service enquiries with status tracking.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className={`btn-ghost !py-2 ${view === "table" ? "!border-primary !text-primary" : ""}`}
            onClick={() => setView("table")}
          >
            Table
          </button>
          <button
            type="button"
            className={`btn-ghost !py-2 ${view === "kanban" ? "!border-primary !text-primary" : ""}`}
            onClick={() => setView("kanban")}
          >
            Kanban
          </button>
        </div>
      </div>

      {error ? <ErrorState message={error} /> : null}

      <form onSubmit={onCreate} className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <input name="name" required placeholder="Name" className="field" />
        <input name="phone" required placeholder="Phone" className="field" />
        <input name="email" placeholder="Email" className="field" />
        <Select
          name="enquiryType"
          aria-label="Enquiry type"
          value={enquiryType}
          onChange={setEnquiryType}
          options={ENQUIRY_OPTIONS}
        />
        <button type="submit" className="btn-primary">
          Create lead
        </button>
      </form>

      {view === "kanban" ? (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {PIPELINE.filter((s) =>
            ["new", "contacted", "interested", "site_visit", "negotiation", "converted"].includes(s),
          ).map((status) => (
            <div key={status} className="card min-w-[220px] flex-1 p-3">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">
                {titleCase(status)}
              </p>
              <div className="mt-3 space-y-2">
                {items
                  .filter((l) => l.status === status)
                  .map((l) => (
                    <div key={l.id} className="rounded-md border border-line bg-sand/40 p-3 text-sm">
                      <p className="font-semibold">{l.name}</p>
                      <p className="text-muted">{l.phone}</p>
                      <p className="mt-1 text-xs text-primary">{l.enquiryType}</p>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-line bg-sand/50 text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-muted">
                      No leads yet. Create one or convert a contact.
                    </td>
                  </tr>
                ) : (
                  items.map((l) => (
                    <tr key={l.id} className="border-b border-line/70 last:border-0">
                      <td className="px-4 py-3 font-medium">{l.name}</td>
                      <td className="px-4 py-3">
                        <a
                          href={`https://wa.me/91${l.phone.replace(/\D/g, "").slice(-10)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-primary"
                        >
                          {l.phone}
                        </a>
                      </td>
                      <td className="px-4 py-3">{l.enquiryType}</td>
                      <td className="px-4 py-3 text-muted">{l.source || "—"}</td>
                      <td className="px-4 py-3">
                        <Select
                          aria-label={`Status for ${l.name}`}
                          value={l.status}
                          disabled={busyId === l.id}
                          onChange={(value) =>
                            void setStatus(l.id, value as LeadStatus)
                          }
                          options={statusOptions}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
