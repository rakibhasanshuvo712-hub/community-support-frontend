"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Ban, CheckCircle2, Clock, Flag, ShieldAlert, Trash2, XCircle } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { useAuth } from "@/components/providers/AppProviders";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface AdminReport {
  id: string;
  target_type: string;
  target_post_id?: string | null;
  target_user_id?: string | null;
  reason: string;
  details?: string | null;
  status: string;
  resolution_note?: string | null;
  reporter_name?: string | null;
  target_user_name?: string | null;
  target_post_title?: string | null;
  created_at: string;
}

export default function AdminComplaintsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "reviewing" | "resolved" | "dismissed">("all");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const isAdmin = user?.role === "admin";

  const { data, isLoading } = useQuery({
    queryKey: ["admin-reports"],
    enabled: Boolean(isAdmin),
    queryFn: () => apiFetch<{ reports: AdminReport[] }>("/admin/reports"),
  });

  if (!authLoading && (!user || !isAdmin)) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <Card className="p-8">
          <ShieldAlert className="mx-auto h-10 w-10 text-rose-600" />
          <h1 className="mt-3 text-xl font-bold">Admin Access Required</h1>
          <p className="mt-2 text-sm text-slate-600">
            This complaints moderation page is restricted to platform administrators.
          </p>
          <Link href="/login">
            <Button className="mt-5">Sign In as Admin</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const handleUpdate = async (reportId: string, status: "reviewing" | "resolved" | "dismissed") => {
    setFeedback(null);
    setErrorMsg(null);
    const reason =
      notes[reportId]?.trim() ||
      (status === "reviewing"
        ? "Marked as under review by administrator"
        : status === "resolved"
          ? "Complaint reviewed and resolved by administrator"
          : "Complaint reviewed and dismissed");
    try {
      await apiFetch(`/admin/reports/${reportId}`, {
        method: "PATCH",
        body: JSON.stringify({ status, reason }),
      });
      await queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
      await queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      setFeedback(`Complaint updated to "${status}".`);
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : "Failed to update complaint");
    }
  };

  const reports = data?.reports ?? [];
  const filtered = statusFilter === "all" ? reports : reports.filter((r) => r.status === statusFilter);
  const openCount = reports.filter((r) => r.status === "open").length;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Flag className="h-5 w-5 text-rose-600" />
            <h1 className="text-3xl font-bold text-slate-900">Complaints & Dispute Queue</h1>
            {openCount > 0 && <Badge variant="destructive">{openCount} Open</Badge>}
          </div>
          <p className="mt-1 text-sm text-slate-600">
            All user complaints and disputes submitted from /complain, posts, and profiles arrive here for admin review.
          </p>
        </div>
        <Link href="/admin">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Admin Console</span>
          </Button>
        </Link>
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          {feedback}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          {errorMsg}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {(["all", "open", "reviewing", "resolved", "dismissed"] as const).map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold capitalize transition ${
              statusFilter === st
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {st} ({st === "all" ? reports.length : reports.filter((r) => r.status === st).length})
          </button>
        ))}
      </div>

      {isLoading ? (
        <Card className="p-8 text-center text-sm text-slate-500">Loading complaints...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-8 text-center text-sm text-slate-500">No complaints match this filter.</Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((r) => (
            <Card key={r.id}>
              <CardContent className="space-y-3 pt-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={r.status === "open" ? "destructive" : r.status === "reviewing" ? "warning" : "secondary"}>
                        {r.status}
                      </Badge>
                      <Badge variant="outline" className="capitalize">
                        {r.target_type}
                      </Badge>
                      <span className="text-xs text-slate-500">
                        Submitted {new Date(r.created_at).toLocaleString()}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{r.reason}</h3>
                    <p className="text-xs text-slate-600">
                      Reporter: <span className="font-medium">{r.reporter_name || "Unknown"}</span>
                      {r.target_user_name && (
                        <>
                          {" • "}Target User:{" "}
                          <Link href={`/profiles/${r.target_user_id}`} className="font-medium text-emerald-700 hover:underline">
                            {r.target_user_name}
                          </Link>
                        </>
                      )}
                      {r.target_post_title && (
                        <>
                          {" • "}Target Post:{" "}
                          <Link href={`/posts/${r.target_post_id}`} className="font-medium text-emerald-700 hover:underline">
                            {r.target_post_title}
                          </Link>
                        </>
                      )}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {r.target_user_id && (
                      <Link href={`/admin?section=users&highlight=${r.target_user_id}`}>
                        <Button size="sm" variant="outline" className="border-rose-200 text-rose-700 hover:bg-rose-50">
                          <Ban className="h-3.5 w-3.5" />
                          <span>Ban / Manage User</span>
                        </Button>
                      </Link>
                    )}
                    {r.target_post_id && (
                      <Link href={`/admin?section=posts&highlight=${r.target_post_id}`}>
                        <Button size="sm" variant="outline" className="border-amber-200 text-amber-800 hover:bg-amber-50">
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete / Manage Post</span>
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>

                {r.details && (
                  <p className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
                    {r.details}
                  </p>
                )}

                {r.resolution_note && (
                  <p className="rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-900">
                    <strong>Resolution Note:</strong> {r.resolution_note}
                  </p>
                )}

                {r.status !== "resolved" && r.status !== "dismissed" && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={notes[r.id] ?? ""}
                      onChange={(e) => setNotes((prev) => ({ ...prev, [r.id]: e.target.value }))}
                      placeholder="Optional resolution / review note..."
                      className="h-9 min-w-[220px] flex-1 rounded-lg border border-slate-300 bg-white px-3 text-xs"
                    />
                    {r.status === "open" && (
                      <Button size="sm" variant="outline" onClick={() => void handleUpdate(r.id, "reviewing")}>
                        <Clock className="h-3.5 w-3.5" />
                        <span>Mark Reviewing</span>
                      </Button>
                    )}
                    <Button size="sm" onClick={() => void handleUpdate(r.id, "resolved")}>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Resolve</span>
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => void handleUpdate(r.id, "dismissed")}>
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Dismiss</span>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
