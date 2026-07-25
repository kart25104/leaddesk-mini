"use client";

import { useEffect, useState, useCallback } from "react";
import { signOut } from "next-auth/react";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { TableSkeleton } from "@/components/TableSkeleton";
import { BUDGET_RANGES, STATUS_OPTIONS } from "@/lib/validators";

type Lead = {
  id: string;
  name: string;
  email: string;
  budgetRange: string;
  message: string;
  status: string;
  createdAt: string;
};

type LoadState = "loading" | "error" | "ready";

const STATUS_STYLES: Record<string, string> = {
  NEW: "bg-blue-50 text-blue-700 ring-1 ring-blue-200",
  CONTACTED: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  CLOSED: "bg-neutral-100 text-neutral-600 ring-1 ring-neutral-200",
};

function budgetLabel(value: string) {
  return BUDGET_RANGES.find((b) => b.value === value)?.label ?? value;
}

export default function AdminPage() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [items, setItems] = useState<Lead[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchLeads = useCallback(async () => {
    setState("loading");
    try {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (status) params.set("status", status);
      const res = await fetch(`/api/admin/leads?${params.toString()}`);
      if (!res.ok) throw new Error("failed");
      const data = await res.json();
      setItems(data.items);
      setState("ready");
    } catch {
      setState("error");
    }
  }, [q, status]);

  useEffect(() => {
    const t = setTimeout(fetchLeads, 300); // debounce search
    return () => clearTimeout(t);
  }, [fetchLeads]);

  async function handleStatusChange(id: string, newStatus: string) {
    setActionError(null);
    const res = await fetch(`/api/admin/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });

    if (!res.ok) {
      setActionError("Couldn't update that lead's status.");
      return;
    }

    const data = await res.json();
    setItems((prev) => prev.map((it) => (it.id === id ? data.lead : it)));
  }

  return (
    <div className="max-w-4xl mx-auto w-full px-4 py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold">Leads</h1>
        <button
          onClick={() => signOut({ callbackUrl: "/admin/login" })}
          className="text-sm text-neutral-500 hover:text-neutral-900"
        >
          Log out
        </button>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <input
          placeholder="Search name or email…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm flex-1 min-w-[200px]"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm"
        >
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {actionError && (
        <p role="alert" className="text-sm text-red-600 mb-3">
          {actionError}
        </p>
      )}

      <div className="bg-white rounded-lg border border-neutral-200 overflow-hidden">
        {state === "loading" && <TableSkeleton />}
        {state === "error" && <ErrorState onRetry={fetchLeads} />}
        {state === "ready" && items.length === 0 && (
          <EmptyState
            title={q || status ? "No matches for this filter" : "No leads yet"}
            description={
              q || status
                ? "Try clearing the search or status filter."
                : "Leads submitted from the landing page will show up here."
            }
          />
        )}
        {state === "ready" && items.length > 0 && (
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 text-neutral-500 text-xs uppercase">
              <tr>
                <th className="text-left px-4 py-2 font-medium">Name</th>
                <th className="text-left px-4 py-2 font-medium">Email</th>
                <th className="text-left px-4 py-2 font-medium">Budget</th>
                <th className="text-left px-4 py-2 font-medium">Message</th>
                <th className="text-left px-4 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {items.map((lead) => (
                <tr key={lead.id}>
                  <td className="px-4 py-3 font-medium">{lead.name}</td>
                  <td className="px-4 py-3 text-neutral-600">{lead.email}</td>
                  <td className="px-4 py-3 text-neutral-600">
                    {budgetLabel(lead.budgetRange)}
                  </td>
                  <td className="px-4 py-3 text-neutral-600 max-w-xs truncate" title={lead.message}>
                    {lead.message}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={lead.status}
                      onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                      className={`rounded-full px-2 py-1 text-xs font-medium border-0 ${STATUS_STYLES[lead.status]}`}
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
