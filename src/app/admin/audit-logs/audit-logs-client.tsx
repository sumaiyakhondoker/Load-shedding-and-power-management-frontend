"use client";

import { useQuery } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Button } from "@/components/ui/button";
import { apiGet } from "@/lib/api-client";
import type { PaginationMeta } from "@/lib/types";

type AuditLog = {
  id: string;
  actorId: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  details: unknown;
  createdAt: string;
};
const dateFormat = new Intl.DateTimeFormat("en-BD", {
  dateStyle: "medium",
  timeStyle: "short",
});

function AuditContent() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const pageValue = Number(params.get("page") ?? "1");
  const page =
    Number.isInteger(pageValue) && pageValue > 0 && pageValue <= 100000
      ? pageValue
      : 1;
  const logsQuery = useQuery({
    queryKey: ["admin", "audit-logs", page],
    queryFn: ({ signal }) =>
      apiGet<{ auditLogs: AuditLog[]; meta: PaginationMeta }>(
        `/api/v1/admin/audit-logs?page=${page}&limit=10`,
        { signal },
      ),
  });
  function navigate(nextPage: number) {
    const next = new URLSearchParams(params.toString());
    next.set("page", String(nextPage));
    router.push(`${pathname}?${next}`);
  }

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#17303b]">
      <DashboardHeader
        title="System audit and reports"
        subtitle="Recorded changes across Gridline"
      />
      <main className="mx-auto max-w-[1200px] px-5 py-8">
        <h1 className="text-2xl font-bold">Recent audit events</h1>
        <p className="mt-2 text-sm text-[#647980]">
          Time, actor, action, and entity from the audit log.
        </p>
        <section
          aria-label="Audit events"
          className="mt-6 rounded-[14px] bg-white p-5"
        >
          {logsQuery.isPending && (
            <output className="block space-y-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-20 animate-pulse rounded-lg bg-[#edf3f0]"
                />
              ))}
            </output>
          )}
          {logsQuery.isError && (
            <div role="alert">
              Could not load audit events. {logsQuery.error.message}{" "}
              <button
                type="button"
                onClick={() => logsQuery.refetch()}
                className="underline"
              >
                Retry
              </button>
            </div>
          )}
          {logsQuery.data?.auditLogs.length === 0 && (
            <p className="py-8 text-center text-[#647980]">
              No audit events have been recorded.
            </p>
          )}
          {logsQuery.data?.auditLogs.map((log) => (
            <article
              key={log.id}
              className="border-b border-[#dde8e4] py-4 last:border-0"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold">
                  {log.action.replaceAll("_", " ")}
                </h2>
                <time
                  dateTime={log.createdAt}
                  className="text-xs text-[#647980]"
                >
                  {dateFormat.format(new Date(log.createdAt))}
                </time>
              </div>
              <p className="mt-2 text-sm text-[#647980]">
                Actor {log.actorId ?? "System"} · {log.entityType}
                {log.entityId ? ` · ${log.entityId}` : ""}
              </p>
              {log.details != null && (
                <details className="mt-2 text-xs text-[#647980]">
                  <summary className="cursor-pointer text-[#147f73]">
                    Details
                  </summary>
                  <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-all rounded-lg bg-[#f4f7f5] p-3">
                    {JSON.stringify(log.details, null, 2)}
                  </pre>
                </details>
              )}
            </article>
          ))}
        </section>
        {logsQuery.data && (
          <nav
            aria-label="Audit log pages"
            className="mt-4 flex items-center justify-between text-sm"
          >
            <span>
              {logsQuery.data.meta.total} events · Page {page}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={page <= 1}
                onClick={() => navigate(page - 1)}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                disabled={page >= logsQuery.data.meta.totalPages}
                onClick={() => navigate(page + 1)}
              >
                Next
              </Button>
            </div>
          </nav>
        )}
      </main>
    </div>
  );
}

export default function AuditLogsClient() {
  return (
    <Suspense
      fallback={<output className="block p-8">Loading audit events…</output>}
    >
      <AuditContent />
    </Suspense>
  );
}
