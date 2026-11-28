"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Button } from "@/components/ui/button";
import { ApiError, apiPatch } from "@/lib/api-client";
import { fetchAllAreas, fetchSchedules } from "@/lib/api-data";
import type { Schedule, ScheduleStatus } from "@/lib/types";

const statuses: ScheduleStatus[] = [
  "DRAFT",
  "PUBLISHED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
];
const filterSchema = z.object({
  areaId: z.string(),
  status: z.union([
    z.enum(statuses as [ScheduleStatus, ...ScheduleStatus[]]),
    z.literal(""),
  ]),
});
const nextStatuses: Record<ScheduleStatus, ScheduleStatus[]> = {
  DRAFT: ["PUBLISHED", "CANCELLED"],
  PUBLISHED: ["IN_PROGRESS", "COMPLETED", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};
const editSchema = z
  .object({
    areaId: z.uuid(),
    title: z.string().trim().min(2).max(255),
    reason: z.string(),
    startsAt: z.string().min(1),
    endsAt: z.string().min(1),
  })
  .refine((value) => new Date(value.startsAt) < new Date(value.endsAt), {
    path: ["endsAt"],
    message: "End must be after start",
  });
type EditValues = z.infer<typeof editSchema>;
const dateFormat = new Intl.DateTimeFormat("en-BD", {
  dateStyle: "medium",
  timeStyle: "short",
});
function inputDate(date: string) {
  const value = new Date(date);
  const local = new Date(value.getTime() - value.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function SchedulesContent() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const rawPage = Number(params.get("page") ?? "1");
  const page =
    Number.isInteger(rawPage) && rawPage > 0 && rawPage <= 100000 ? rawPage : 1;
  const rawStatus = params.get("status");
  const status = statuses.find((value) => value === rawStatus);
  const areaId = params.get("areaId") ?? "";
  const filterForm = useForm<z.infer<typeof filterSchema>>({
    resolver: zodResolver(filterSchema),
    values: { areaId, status: status ?? "" },
  });
  const [editing, setEditing] = useState<Schedule | null>(null);
  const [pendingTransition, setPendingTransition] = useState<{
    schedule: Schedule;
    status: ScheduleStatus;
  } | null>(null);
  const queryClient = useQueryClient();
  const schedulesQuery = useQuery({
    queryKey: ["schedules", "admin", page, status, areaId],
    queryFn: ({ signal }) =>
      fetchSchedules(
        { page, limit: 10, status, areaId: areaId || undefined },
        signal,
      ),
  });
  const areasQuery = useQuery({
    queryKey: ["areas", "all"],
    queryFn: ({ signal }) => fetchAllAreas(signal),
  });
  const editForm = useForm<EditValues>({
    resolver: zodResolver(editSchema),
    values: {
      areaId: editing?.areaId ?? "",
      title: editing?.title ?? "",
      reason: editing?.reason ?? "",
      startsAt: editing ? inputDate(editing.startsAt) : "",
      endsAt: editing ? inputDate(editing.endsAt) : "",
    },
  });
  function navigate(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    router.push(`${pathname}?${next}`);
  }
  function errorMessage(error: Error) {
    return error instanceof ApiError && error.status === 409
      ? `Schedule conflict: ${error.message}`
      : error.message;
  }
  const editMutation = useMutation({
    mutationFn: (values: EditValues) =>
      apiPatch<Schedule>(`/api/v1/schedules/${editing?.id}`, {
        areaId: values.areaId,
        title: values.title.trim(),
        reason: values.reason.trim() || null,
        startsAt: new Date(values.startsAt).toISOString(),
        endsAt: new Date(values.endsAt).toISOString(),
      }),
    onSuccess: () => {
      toast.success("Draft schedule updated");
      editForm.reset();
      setEditing(null);
      void queryClient.invalidateQueries();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ScheduleStatus }) =>
      apiPatch<Schedule>(`/api/v1/schedules/${id}/status`, { status }),
    onSuccess: () => {
      toast.success("Schedule status updated");
      setPendingTransition(null);
      void queryClient.invalidateQueries();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const inputClass =
    "mt-1 block h-11 w-full rounded-lg border border-[#dde8e4] bg-white px-3 text-sm";

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#17303b]">
      <DashboardHeader
        title="Area schedule management"
        subtitle="Create and manage planned outages"
      />
      <main className="mx-auto max-w-[1200px] px-5 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold">Area schedules</h1>
          <Link
            href="/admin/schedules/new"
            className="rounded-xl bg-[#147f73] px-5 py-3 text-sm font-semibold text-white"
          >
            Create schedule
          </Link>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <label className="text-sm">
            Area
            <select
              {...filterForm.register("areaId", {
                onChange: (event) =>
                  navigate({ areaId: event.target.value, page: null }),
              })}
              className={`${inputClass} min-w-48`}
            >
              <option value="">All areas</option>
              {areasQuery.data?.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Status
            <select
              {...filterForm.register("status", {
                onChange: (event) =>
                  navigate({ status: event.target.value, page: null }),
              })}
              className={`${inputClass} min-w-48`}
            >
              <option value="">All statuses</option>
              {statuses.map((value) => (
                <option key={value} value={value}>
                  {value.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </label>
        </div>
        <section
          aria-label="Schedules"
          className="mt-6 rounded-[14px] bg-white p-5"
        >
          {schedulesQuery.isPending && (
            <output className="block space-y-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-20 animate-pulse rounded-lg bg-[#edf3f0]"
                />
              ))}
            </output>
          )}
          {schedulesQuery.isError && (
            <div role="alert">
              Could not load schedules. {schedulesQuery.error.message}{" "}
              <button
                type="button"
                className="underline"
                onClick={() => schedulesQuery.refetch()}
              >
                Retry
              </button>
            </div>
          )}
          {schedulesQuery.data?.schedules.length === 0 && (
            <p className="py-8 text-center text-[#647980]">
              No schedules match these filters.
            </p>
          )}
          {schedulesQuery.data?.schedules.map((schedule) => (
            <article
              key={schedule.id}
              className="flex flex-wrap items-center justify-between gap-4 border-b border-[#dde8e4] py-4 last:border-0"
            >
              <div>
                <h2 className="font-semibold">{schedule.title}</h2>
                <p className="mt-1 text-sm text-[#647980]">
                  {areasQuery.data?.find((area) => area.id === schedule.areaId)
                    ?.name ?? "Area loading"}{" "}
                  · {dateFormat.format(new Date(schedule.startsAt))} –{" "}
                  {dateFormat.format(new Date(schedule.endsAt))}
                </p>
                <p className="mt-1 text-xs text-[#647980]">
                  Duration:{" "}
                  {Math.round(
                    (new Date(schedule.endsAt).getTime() -
                      new Date(schedule.startsAt).getTime()) /
                      60000,
                  )}{" "}
                  minutes · Reason: {schedule.reason || "Not specified"}
                </p>
                <p className="mt-1 text-xs font-semibold text-[#147f73]">
                  {schedule.status.replaceAll("_", " ")}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {schedule.status === "DRAFT" && (
                  <Button
                    variant="outline"
                    onClick={() => setEditing(schedule)}
                  >
                    Edit draft
                  </Button>
                )}
                {nextStatuses[schedule.status].map((next) => (
                  <Button
                    key={next}
                    variant="outline"
                    disabled={
                      statusMutation.isPending ||
                      (next === "IN_PROGRESS" &&
                        new Date(schedule.startsAt) > new Date()) ||
                      (next === "COMPLETED" &&
                        schedule.status === "PUBLISHED" &&
                        new Date(schedule.endsAt) > new Date()) ||
                      (next === "PUBLISHED" &&
                        new Date(schedule.startsAt) <= new Date())
                    }
                    onClick={() =>
                      setPendingTransition({ schedule, status: next })
                    }
                  >
                    {next.replaceAll("_", " ")}
                  </Button>
                ))}
              </div>
            </article>
          ))}
        </section>
        {schedulesQuery.data && (
          <nav
            aria-label="Schedule pages"
            className="mt-4 flex items-center justify-between text-sm"
          >
            <span>
              {schedulesQuery.data.meta.total} schedules · Page {page}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={page <= 1}
                onClick={() => navigate({ page: String(page - 1) })}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                disabled={page >= schedulesQuery.data.meta.totalPages}
                onClick={() => navigate({ page: String(page + 1) })}
              >
                Next
              </Button>
            </div>
          </nav>
        )}
        {editing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <form
              onSubmit={editForm.handleSubmit((values) =>
                editMutation.mutate(values),
              )}
              className="max-h-[90vh] w-full max-w-lg space-y-3 overflow-y-auto rounded-2xl bg-white p-6"
            >
              <h2 className="text-xl font-bold">Edit draft schedule</h2>
              <label className="block text-sm">
                Area
                <select {...editForm.register("areaId")} className={inputClass}>
                  {areasQuery.data?.map((area) => (
                    <option key={area.id} value={area.id}>
                      {area.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm">
                Title
                <input {...editForm.register("title")} className={inputClass} />
              </label>
              <label className="block text-sm">
                Reason
                <input
                  {...editForm.register("reason")}
                  className={inputClass}
                />
              </label>
              <label className="block text-sm">
                Start
                <input
                  type="datetime-local"
                  {...editForm.register("startsAt")}
                  className={inputClass}
                />
              </label>
              <label className="block text-sm">
                End
                <input
                  type="datetime-local"
                  {...editForm.register("endsAt")}
                  className={inputClass}
                />
              </label>
              {Object.entries(editForm.formState.errors).map(
                ([field, error]) => (
                  <p key={field} className="text-xs text-red-700">
                    {error.message}
                  </p>
                ),
              )}
              <div className="flex gap-2">
                <Button type="submit" disabled={editMutation.isPending}>
                  Save changes
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    editForm.reset();
                    setEditing(null);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        )}
        {pendingTransition && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <section
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="schedule-transition-title"
              className="w-full max-w-md rounded-2xl bg-white p-6"
            >
              <h2 id="schedule-transition-title" className="text-xl font-bold">
                Confirm schedule change
              </h2>
              <p className="mt-2 text-sm text-[#647980]">
                Change {pendingTransition.schedule.title} from{" "}
                {pendingTransition.schedule.status.replaceAll("_", " ")} to{" "}
                {pendingTransition.status.replaceAll("_", " ")}?
              </p>
              <div className="mt-6 flex gap-2">
                <Button
                  disabled={statusMutation.isPending}
                  onClick={() =>
                    statusMutation.mutate({
                      id: pendingTransition.schedule.id,
                      status: pendingTransition.status,
                    })
                  }
                >
                  Confirm
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setPendingTransition(null)}
                >
                  Cancel
                </Button>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

export default function AdminSchedulesClient() {
  return (
    <Suspense
      fallback={<output className="block p-8">Loading schedules…</output>}
    >
      <SchedulesContent />
    </Suspense>
  );
}
