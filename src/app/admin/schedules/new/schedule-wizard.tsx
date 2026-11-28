"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Button } from "@/components/ui/button";
import { ApiError, apiPost } from "@/lib/api-client";
import { fetchAllAreas } from "@/lib/api-data";
import type { Schedule } from "@/lib/types";

const schema = z
  .object({
    areaId: z.uuid("Select an area"),
    title: z
      .string()
      .trim()
      .min(2, "Enter a title of at least two characters")
      .max(255),
    reason: z.string(),
    startsAt: z.string().min(1, "Choose a start time"),
    endsAt: z.string().min(1, "Choose an end time"),
  })
  .refine(
    (values) =>
      !values.startsAt ||
      !values.endsAt ||
      new Date(values.startsAt) < new Date(values.endsAt),
    { path: ["endsAt"], message: "End time must be after start time" },
  );
type FormValues = z.infer<typeof schema>;
const dateFormat = new Intl.DateTimeFormat("en-BD", {
  dateStyle: "full",
  timeStyle: "short",
});

export default function ScheduleWizard() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(1);
  const areasQuery = useQuery({
    queryKey: ["areas", "all"],
    queryFn: ({ signal }) => fetchAllAreas(signal),
  });
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      areaId: "",
      title: "",
      reason: "",
      startsAt: "",
      endsAt: "",
    },
  });
  const values = form.watch();
  const create = useMutation({
    mutationFn: (input: FormValues) =>
      apiPost<Schedule>("/api/v1/schedules", {
        areaId: input.areaId,
        title: input.title.trim(),
        reason: input.reason.trim() || null,
        startsAt: new Date(input.startsAt).toISOString(),
        endsAt: new Date(input.endsAt).toISOString(),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries();
      toast.success("Draft schedule created");
      form.reset();
      setStep(1);
      router.push("/admin/schedules");
    },
    onError: (error) =>
      toast.error(
        error instanceof ApiError && error.status === 409
          ? `Schedule conflict: ${error.message}`
          : error.message,
      ),
  });
  async function next() {
    const fields: (keyof FormValues)[] =
      step === 1 ? ["areaId", "title"] : ["startsAt", "endsAt"];
    if (await form.trigger(fields)) setStep(step + 1);
  }
  const inputClass =
    "mt-2 block h-11 w-full rounded-xl border border-[#dde8e4] bg-white px-4 text-sm outline-none focus:border-[#147f73]";

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#17303b]">
      <DashboardHeader
        title="Create area schedule"
        subtitle="Prepare a planned outage for review"
      />
      <main className="mx-auto max-w-[1100px] px-5 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold">Create schedule</h1>
          <Link
            href="/admin/schedules"
            className="text-sm font-semibold text-[#147f73]"
          >
            Back to schedules
          </Link>
        </div>
        <ol className="mt-6 flex flex-wrap gap-3 text-sm font-semibold">
          {["Area & details", "Time window", "Review"].map((label, index) => (
            <li
              key={label}
              className={`rounded-xl px-4 py-2 ${step === index + 1 ? "bg-[#147f73] text-white" : "bg-white text-[#647980]"}`}
            >
              {index + 1}. {label}
            </li>
          ))}
        </ol>
        <form
          onSubmit={form.handleSubmit((input) => create.mutate(input))}
          className="mt-6 max-w-2xl rounded-[14px] bg-white p-6 sm:p-8"
        >
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold">Area and details</h2>
              <div>
                <label htmlFor="areaId" className="text-sm font-semibold">
                  Area
                </label>
                {areasQuery.isPending ? (
                  <output
                    className="mt-2 block h-11 animate-pulse rounded-xl bg-[#edf3f0]"
                    aria-label="Loading areas"
                  />
                ) : areasQuery.isError ? (
                  <p role="alert" className="mt-2 text-sm text-red-700">
                    Could not load areas.{" "}
                    <button
                      type="button"
                      onClick={() => areasQuery.refetch()}
                      className="underline"
                    >
                      Retry
                    </button>
                  </p>
                ) : (
                  <select
                    id="areaId"
                    className={inputClass}
                    {...form.register("areaId")}
                  >
                    <option value="">Select an area</option>
                    {areasQuery.data?.map((area) => (
                      <option key={area.id} value={area.id}>
                        {area.name}
                      </option>
                    ))}
                  </select>
                )}
                {form.formState.errors.areaId && (
                  <p className="mt-1 text-xs text-red-700">
                    {form.formState.errors.areaId.message}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="title" className="text-sm font-semibold">
                  Schedule title
                </label>
                <input
                  id="title"
                  className={inputClass}
                  placeholder="Mirpur area maintenance"
                  {...form.register("title")}
                />
                {form.formState.errors.title && (
                  <p className="mt-1 text-xs text-red-700">
                    {form.formState.errors.title.message}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="reason" className="text-sm font-semibold">
                  Reason (optional)
                </label>
                <textarea
                  id="reason"
                  rows={3}
                  className={`${inputClass} h-auto py-3`}
                  {...form.register("reason")}
                />
              </div>
            </div>
          )}
          {step === 2 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold">Time window</h2>
              <div>
                <label htmlFor="startsAt" className="text-sm font-semibold">
                  Starts at
                </label>
                <input
                  id="startsAt"
                  type="datetime-local"
                  className={inputClass}
                  {...form.register("startsAt")}
                />
                {form.formState.errors.startsAt && (
                  <p className="mt-1 text-xs text-red-700">
                    {form.formState.errors.startsAt.message}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="endsAt" className="text-sm font-semibold">
                  Ends at
                </label>
                <input
                  id="endsAt"
                  type="datetime-local"
                  className={inputClass}
                  {...form.register("endsAt")}
                />
                {form.formState.errors.endsAt && (
                  <p className="mt-1 text-xs text-red-700">
                    {form.formState.errors.endsAt.message}
                  </p>
                )}
              </div>
              <p className="text-sm text-[#647980]">
                Times use your device’s local timezone and are sent with an
                explicit UTC offset.
              </p>
            </div>
          )}
          {step === 3 && (
            <div>
              <h2 className="text-xl font-bold">Review draft</h2>
              <dl className="mt-6 space-y-5 text-sm">
                <div>
                  <dt className="text-[#647980]">Area</dt>
                  <dd className="mt-1 font-semibold">
                    {
                      areasQuery.data?.find((area) => area.id === values.areaId)
                        ?.name
                    }
                  </dd>
                </div>
                <div>
                  <dt className="text-[#647980]">Title</dt>
                  <dd className="mt-1 font-semibold">{values.title}</dd>
                </div>
                {values.reason && (
                  <div>
                    <dt className="text-[#647980]">Reason</dt>
                    <dd className="mt-1">{values.reason}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-[#647980]">Start</dt>
                  <dd className="mt-1">
                    {dateFormat.format(new Date(values.startsAt))}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#647980]">End</dt>
                  <dd className="mt-1">
                    {dateFormat.format(new Date(values.endsAt))}
                  </dd>
                </div>
              </dl>
              <p className="mt-6 rounded-xl bg-[#e5f3ef] p-4 text-sm text-[#147f73]">
                This schedule will be created as a draft. Publish it separately
                from schedule management.
              </p>
            </div>
          )}
          <div className="mt-8 flex gap-3">
            {step > 1 && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep(step - 1)}
              >
                Back
              </Button>
            )}
            {step < 3 ? (
              <Button
                type="button"
                onClick={next}
                disabled={step === 1 && !areasQuery.data?.length}
                className="bg-[#147f73] text-white hover:bg-[#106c62]"
              >
                Continue
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={create.isPending}
                className="bg-[#147f73] text-white hover:bg-[#106c62]"
              >
                {create.isPending ? "Creating…" : "Create draft"}
              </Button>
            )}
          </div>
        </form>
      </main>
    </div>
  );
}
