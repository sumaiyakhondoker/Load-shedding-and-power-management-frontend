"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Button } from "@/components/ui/button";
import { fetchAllAreas, fetchMyProfile, updateMyProfile } from "@/lib/api-data";

const schema = z.object({
  name: z.string().trim().min(2).max(255),
  phone: z.string().trim().max(30),
  areaId: z.string(),
});
type FormValues = z.infer<typeof schema>;

export default function ProfileClient({
  workspace = "customer",
}: {
  workspace?: "customer" | "technician" | "admin";
}) {
  const queryClient = useQueryClient();
  const profileQuery = useQuery({
    queryKey: ["profile", "me"],
    queryFn: ({ signal }) => fetchMyProfile(signal),
  });
  const areasQuery = useQuery({
    queryKey: ["areas", "all"],
    queryFn: ({ signal }) => fetchAllAreas(signal),
  });
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: {
      name: profileQuery.data?.name ?? "",
      phone: profileQuery.data?.phone ?? "",
      areaId: profileQuery.data?.areaId ?? "",
    },
  });
  const updateProfile = useMutation({
    mutationFn: (values: FormValues) =>
      updateMyProfile({
        name: values.name.trim(),
        phone: values.phone.trim() || null,
        areaId: values.areaId || null,
      }),
    onSuccess: (user) => {
      queryClient.setQueryData(["profile", "me"], user);
      void queryClient.invalidateQueries({ queryKey: ["schedules"] });
      void queryClient.invalidateQueries({ queryKey: ["outage-reports"] });
      toast.success("Profile updated");
    },
    onError: (error) => toast.error(error.message),
  });
  const fieldClass =
    "mt-2 h-11 w-full rounded-xl border border-[#dde8e4] bg-white px-4 text-sm outline-none focus:border-[#147f73]";

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#17303b] lg:flex">
      {workspace === "customer" && <DashboardSidebar activeItem="profile" />}
      <div className="min-w-0 flex-1">
        <DashboardHeader
          title="My profile"
          subtitle="Manage your contact information and preferred area"
        />
        <main className="mx-auto max-w-[1200px] px-5 py-8 sm:px-10">
          {workspace !== "customer" && (
            <Link
              href={workspace === "admin" ? "/admin" : "/technician"}
              className="mb-5 inline-block text-sm font-semibold text-[#147f73]"
            >
              ← {workspace === "admin" ? "Admin overview" : "Work queue"}
            </Link>
          )}
          <h1 className="text-2xl font-bold">Profile &amp; area</h1>
          {profileQuery.isPending && (
            <output
              className="mt-8 block h-96 animate-pulse rounded-xl bg-white"
              aria-label="Loading profile"
            />
          )}
          {profileQuery.isError && (
            <div role="alert" className="mt-8 rounded-xl bg-white p-6">
              Could not load profile. {profileQuery.error.message}{" "}
              <button
                type="button"
                onClick={() => profileQuery.refetch()}
                className="ml-2 font-semibold text-[#147f73]"
              >
                Retry
              </button>
            </div>
          )}
          {profileQuery.data && (
            <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
              <form
                onSubmit={form.handleSubmit((values) =>
                  updateProfile.mutate(values),
                )}
                className="space-y-5 rounded-[14px] bg-white p-6"
              >
                <h2 className="text-xl font-bold">Personal information</h2>
                <div>
                  <label
                    htmlFor="name"
                    className="text-xs font-semibold text-[#647980]"
                  >
                    FULL NAME
                  </label>
                  <input
                    id="name"
                    className={fieldClass}
                    {...form.register("name")}
                  />
                  {form.formState.errors.name && (
                    <p className="mt-1 text-xs text-red-700">
                      {form.formState.errors.name.message}
                    </p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="email"
                    className="text-xs font-semibold text-[#647980]"
                  >
                    EMAIL ADDRESS
                  </label>
                  <input
                    id="email"
                    value={profileQuery.data.email}
                    readOnly
                    className={`${fieldClass} bg-[#f4f7f5] text-[#647980]`}
                  />
                </div>
                <div>
                  <label
                    htmlFor="phone"
                    className="text-xs font-semibold text-[#647980]"
                  >
                    PHONE
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    className={fieldClass}
                    {...form.register("phone")}
                  />
                  {form.formState.errors.phone && (
                    <p className="mt-1 text-xs text-red-700">
                      {form.formState.errors.phone.message}
                    </p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="areaId"
                    className="text-xs font-semibold text-[#647980]"
                  >
                    PREFERRED AREA
                  </label>
                  {areasQuery.isPending ? (
                    <output
                      className="mt-2 block h-11 animate-pulse rounded-xl bg-[#edf3f0]"
                      aria-label="Loading areas"
                    />
                  ) : areasQuery.isError ? (
                    <p role="alert" className="mt-2 text-sm text-red-700">
                      Areas unavailable.{" "}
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
                      className={fieldClass}
                      {...form.register("areaId")}
                    >
                      <option value="">No preferred area</option>
                      {areasQuery.data?.map((area) => (
                        <option key={area.id} value={area.id}>
                          {area.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <Button
                  type="submit"
                  disabled={updateProfile.isPending || areasQuery.isPending}
                  className="h-11 bg-[#147f73] px-6 text-white hover:bg-[#106c62]"
                >
                  {updateProfile.isPending ? "Saving…" : "Save changes"}
                </Button>
              </form>
              <aside className="h-fit rounded-[14px] bg-white p-6">
                <h2 className="text-lg font-bold">Preferred area</h2>
                <p className="mt-5 text-sm font-semibold">
                  {areasQuery.data?.find(
                    (area) => area.id === profileQuery.data.areaId,
                  )?.name ?? "No area selected"}
                </p>
                <p className="mt-2 text-xs text-[#147f73]">
                  Schedules linked to your preferred area
                </p>
                <p className="mt-8 text-xs text-[#647980]">Account role</p>
                <p className="mt-2 text-sm font-semibold">
                  {profileQuery.data.role}
                </p>
              </aside>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
