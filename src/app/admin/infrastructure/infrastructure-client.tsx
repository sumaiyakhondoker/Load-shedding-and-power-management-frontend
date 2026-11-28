"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Button } from "@/components/ui/button";
import {
  ApiError,
  apiDelete,
  apiGet,
  apiPatch,
  apiPost,
} from "@/lib/api-client";
import type { PaginationMeta } from "@/lib/types";

const resources = ["zones", "substations", "feeders", "areas"] as const;
type Resource = (typeof resources)[number];
type Row = {
  id: string;
  name: string;
  code?: string;
  description?: string | null;
  address?: string | null;
  zoneId?: string;
  substationId?: string;
  feederId?: string;
};
type ResourceConfig = {
  label: string;
  endpoint: string;
  key: Resource;
  parent?: {
    field: "zoneId" | "substationId" | "feederId";
    resource: Resource;
    label: string;
  };
  extra?: "description" | "address" | "code";
};
const configs: Record<Resource, ResourceConfig> = {
  zones: {
    label: "Distribution zones",
    endpoint: "distribution-zones",
    key: "zones",
    extra: "description",
  },
  substations: {
    label: "Substations",
    endpoint: "substations",
    key: "substations",
    parent: { field: "zoneId", resource: "zones", label: "Distribution zone" },
    extra: "code",
  },
  feeders: {
    label: "Feeders",
    endpoint: "feeders",
    key: "feeders",
    parent: {
      field: "substationId",
      resource: "substations",
      label: "Substation",
    },
    extra: "code",
  },
  areas: {
    label: "Areas",
    endpoint: "areas",
    key: "areas",
    parent: { field: "feederId", resource: "feeders", label: "Feeder" },
    extra: "address",
  },
};
type FormValues = {
  name: string;
  code: string;
  description: string;
  address: string;
  parentId: string;
};
const formSchema = z.object({
  name: z.string().trim().min(2).max(255),
  code: z.string().max(100),
  description: z.string(),
  address: z.string(),
  parentId: z.string(),
});
const searchSchema = z.object({
  search: z.string().trim().max(100, "Search must be 100 characters or fewer."),
  parentId: z.string(),
});
type SearchValues = z.infer<typeof searchSchema>;

async function fetchPage(
  resource: Resource,
  page: number,
  search: string,
  parentId: string,
) {
  const config = configs[resource];
  const params = new URLSearchParams({ page: String(page), limit: "10" });
  if (search) params.set("search", search);
  if (config.parent && parentId) params.set(config.parent.field, parentId);
  const result = await apiGet<Record<string, Row[] | PaginationMeta>>(
    `/api/v1/${config.endpoint}?${params}`,
    { authenticated: false },
  );
  return {
    rows: result[config.key] as Row[],
    meta: result.meta as PaginationMeta,
  };
}

async function fetchOptions(resource: Resource): Promise<Row[]> {
  const rows: Row[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const result = await fetchPage(resource, page, "", "");
    rows.push(...result.rows);
    totalPages = result.meta.totalPages;
    page += 1;
  } while (page <= totalPages);
  return rows;
}

function InfrastructureContent() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const rawResource = params.get("resource");
  const resource = resources.find((value) => value === rawResource) ?? "zones";
  const config = configs[resource];
  const pageValue = Number(params.get("page") ?? "1");
  const page =
    Number.isInteger(pageValue) && pageValue >= 1 && pageValue <= 100000
      ? pageValue
      : 1;
  const search = params.get("search") ?? "";
  const parentId = params.get("parentId") ?? "";
  const searchForm = useForm<SearchValues>({
    resolver: zodResolver(searchSchema),
    values: { search, parentId },
  });
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [deleting, setDeleting] = useState<Row | null>(null);
  const queryClient = useQueryClient();
  const listQuery = useQuery({
    queryKey: ["infrastructure", resource, page, search, parentId],
    queryFn: () => fetchPage(resource, page, search, parentId),
  });
  const optionsQuery = useQuery({
    queryKey: ["infrastructure", "options", config.parent?.resource],
    queryFn: () => fetchOptions(config.parent?.resource ?? "zones"),
    enabled: !!config.parent,
  });
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    values: {
      name: editing && editing !== "new" ? editing.name : "",
      code: editing && editing !== "new" ? (editing.code ?? "") : "",
      description:
        editing && editing !== "new" ? (editing.description ?? "") : "",
      address: editing && editing !== "new" ? (editing.address ?? "") : "",
      parentId:
        editing && editing !== "new" && config.parent
          ? (editing[config.parent.field] ?? "")
          : "",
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

  const save = useMutation({
    mutationFn: async (values: FormValues) => {
      if (config.parent && !z.uuid().safeParse(values.parentId).success)
        throw new Error(`Select a ${config.parent.label.toLowerCase()}.`);
      if (config.extra === "code" && !values.code.trim())
        throw new Error("Code is required.");
      if (
        config.extra === "description" &&
        values.description.trim().length > 0 &&
        values.description.trim().length < 10
      )
        throw new Error("Description must be at least 10 characters.");
      const body: Record<string, string | null> = { name: values.name.trim() };
      if (config.parent) body[config.parent.field] = values.parentId;
      if (config.extra)
        body[config.extra] =
          config.extra === "code"
            ? values.code.trim()
            : values[config.extra].trim() || null;
      if (resource === "substations")
        body.address = values.address.trim() || null;
      const path = `/api/v1/${config.endpoint}`;
      return editing && editing !== "new"
        ? apiPatch<Row>(`${path}/${editing.id}`, body)
        : apiPost<Row>(path, body);
    },
    onSuccess: () => {
      toast.success(
        editing === "new" ? "Resource created" : "Resource updated",
      );
      form.reset();
      setEditing(null);
      void queryClient.invalidateQueries();
    },
    onError: (error) => toast.error(error.message),
  });
  const remove = useMutation({
    mutationFn: (id: string) => apiDelete(`/api/v1/${config.endpoint}/${id}`),
    onSuccess: () => {
      toast.success("Resource deleted");
      setDeleting(null);
      void queryClient.invalidateQueries();
    },
    onError: (error) =>
      toast.error(
        error instanceof ApiError && error.status === 409
          ? `Cannot delete this resource while dependent records exist: ${error.message}`
          : error.message,
      ),
  });

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#17303b]">
      <DashboardHeader
        title="Infrastructure management"
        subtitle="Zone → substation → feeder → area"
      />
      <main className="mx-auto max-w-[1200px] px-5 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold">Network resources</h1>
          <Button
            onClick={() => setEditing("new")}
            className="bg-[#147f73] text-white"
          >
            Add {config.label.slice(0, -1).toLowerCase()}
          </Button>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {resources.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() =>
                navigate({
                  resource: item,
                  page: null,
                  parentId: null,
                  search: null,
                })
              }
              className={`rounded-xl px-4 py-2 text-sm font-semibold ${resource === item ? "bg-[#147f73] text-white" : "bg-white text-[#647980]"}`}
            >
              {configs[item].label}
            </button>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <form
            id="resource-search-form"
            onSubmit={searchForm.handleSubmit(({ search }) =>
              navigate({ search, page: null }),
            )}
            noValidate
            className="flex items-center gap-2"
          >
            <input
              type="search"
              {...searchForm.register("search")}
              aria-label="Search resources"
              aria-invalid={!!searchForm.formState.errors.search}
              className="h-11 rounded-xl border border-[#dde8e4] bg-white px-4"
              placeholder="Search name or code"
            />
            {searchForm.formState.errors.search && (
              <span className="text-xs text-[#8d302a]">
                {searchForm.formState.errors.search.message}
              </span>
            )}
          </form>
          {config.parent && (
            <select
              aria-label={`Filter by ${config.parent.label}`}
              {...searchForm.register("parentId", {
                onChange: (event) =>
                  navigate({ parentId: event.target.value, page: null }),
              })}
              className="h-11 rounded-xl border border-[#dde8e4] bg-white px-4"
            >
              <option value="">All {config.parent.label.toLowerCase()}s</option>
              {optionsQuery.data?.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.name}
                </option>
              ))}
            </select>
          )}
          <Button
            type="submit"
            form="resource-search-form"
            className="h-11 rounded-xl px-4"
          >
            Search
          </Button>
        </div>
        <section
          className="mt-5 rounded-[14px] bg-white p-5"
          aria-label={config.label}
        >
          {listQuery.isPending && (
            <output className="block space-y-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-14 animate-pulse rounded-lg bg-[#edf3f0]"
                />
              ))}
            </output>
          )}
          {listQuery.isError && (
            <div role="alert">
              Could not load resources. {listQuery.error.message}{" "}
              <button
                type="button"
                onClick={() => listQuery.refetch()}
                className="underline"
              >
                Retry
              </button>
            </div>
          )}
          {listQuery.data?.rows.length === 0 && (
            <p className="py-8 text-center text-[#647980]">
              No {config.label.toLowerCase()} found.
            </p>
          )}
          {listQuery.data?.rows.map((row) => (
            <div
              key={row.id}
              className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dde8e4] py-4 last:border-0"
            >
              <div>
                <h2 className="font-semibold">{row.name}</h2>
                <p className="text-xs text-[#647980]">
                  {config.parent
                    ? `${config.parent.label}: ${optionsQuery.data?.find((parent) => parent.id === row[config.parent?.field ?? "zoneId"])?.name ?? row[config.parent.field] ?? "Unknown"} · `
                    : ""}
                  {[row.code, row.description, row.address]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setEditing(row)}>
                  Edit
                </Button>
                <Button variant="destructive" onClick={() => setDeleting(row)}>
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </section>
        {listQuery.data && (
          <nav
            aria-label="Resource pages"
            className="mt-4 flex items-center justify-between text-sm"
          >
            <span>
              {listQuery.data.meta.total} total · Page {page}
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
                disabled={page >= listQuery.data.meta.totalPages}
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
              onSubmit={form.handleSubmit((values) => save.mutate(values))}
              className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6"
              aria-label={
                editing === "new"
                  ? `Add ${config.label}`
                  : `Edit ${config.label}`
              }
            >
              <h2 className="text-xl font-bold">
                {editing === "new" ? "Add" : "Edit"}{" "}
                {config.label.toLowerCase()}
              </h2>
              <label className="block text-sm">
                Name
                <input
                  {...form.register("name")}
                  className="mt-1 block w-full rounded-lg border p-2"
                />
              </label>
              {form.formState.errors.name && (
                <p className="text-xs text-red-700">
                  {form.formState.errors.name.message}
                </p>
              )}
              {config.parent && (
                <label className="block text-sm">
                  {config.parent.label}
                  <select
                    {...form.register("parentId")}
                    className="mt-1 block w-full rounded-lg border p-2"
                  >
                    <option value="">Select</option>
                    {optionsQuery.data?.map((row) => (
                      <option key={row.id} value={row.id}>
                        {row.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {config.extra && (
                <label className="block text-sm">
                  {config.extra[0].toUpperCase() + config.extra.slice(1)}
                  <input
                    {...form.register(config.extra)}
                    className="mt-1 block w-full rounded-lg border p-2"
                  />
                </label>
              )}
              {resource === "substations" && (
                <label className="block text-sm">
                  Address
                  <input
                    {...form.register("address")}
                    className="mt-1 block w-full rounded-lg border p-2"
                  />
                </label>
              )}
              <div className="flex gap-2">
                <Button type="submit" disabled={save.isPending}>
                  Save
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    form.reset();
                    setEditing(null);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        )}
        {deleting && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="delete-title"
              className="w-full max-w-md rounded-2xl bg-white p-6"
            >
              <h2 id="delete-title" className="text-lg font-bold">
                Delete {deleting.name}?
              </h2>
              <p className="mt-2 text-sm text-[#647980]">
                This removes the resource from active listings.
              </p>
              <div className="mt-6 flex gap-2">
                <Button
                  variant="destructive"
                  disabled={remove.isPending}
                  onClick={() => remove.mutate(deleting.id)}
                >
                  Delete
                </Button>
                <Button variant="outline" onClick={() => setDeleting(null)}>
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function InfrastructureClient() {
  return (
    <Suspense
      fallback={<output className="block p-8">Loading infrastructure…</output>}
    >
      <InfrastructureContent />
    </Suspense>
  );
}
