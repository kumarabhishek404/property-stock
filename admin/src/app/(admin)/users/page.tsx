"use client";

import { useEffect, useMemo, useState } from "react";
import { getUsers } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDate, titleCase } from "@/lib/format";
import type { User } from "@/lib/types";
import { Reveal } from "@/components/motion/Motion";
import { ErrorState, LoadingState } from "@/components/ui";

export default function UsersPage() {
  const { token } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    getUsers(token)
      .then((data) => {
        if (!cancelled) setUsers(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load users");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q),
    );
  }, [users, query]);

  if (loading) return <LoadingState label="Loading users…" />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-6">
      <Reveal>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
          Users
        </h1>
        <p className="mt-1 text-sm text-ink/55">
          All registered accounts on PropertyStock
        </p>
      </Reveal>

      <Reveal delay={0.05}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, email, role…"
          className="field max-w-sm"
        />
      </Reveal>

      <Reveal delay={0.08}>
      <div className="overflow-x-auto rounded-2xl border border-line bg-white/70">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-line bg-sand/60 text-xs uppercase tracking-wide text-ink/50">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Phone</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Joined</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-ink/45">
                  No users found.
                </td>
              </tr>
            ) : (
              filtered.map((user) => (
                <tr
                  key={user.id}
                  className="border-b border-line/70 last:border-0"
                >
                  <td className="px-4 py-3 font-medium text-ink">{user.name}</td>
                  <td className="px-4 py-3 text-ink/65">{user.email}</td>
                  <td className="px-4 py-3 text-ink/65">
                    {user.phone || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${
                        user.role === "admin"
                          ? "bg-forest/10 text-forest ring-forest/25"
                          : "bg-sand text-ink/65 ring-line"
                      }`}
                    >
                      {titleCase(user.role)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${
                        user.isActive
                          ? "bg-mint/15 text-forest ring-mint/30"
                          : "bg-line/70 text-ink/50 ring-line"
                      }`}
                    >
                      {user.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-ink/65">
                    {formatDate(user.createdAt)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      </Reveal>
    </div>
  );
}
