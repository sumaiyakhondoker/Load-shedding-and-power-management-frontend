"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Button } from "@/components/ui/button";
import { apiGet, apiPatch } from "@/lib/api-client";
import { useSessionStore } from "@/lib/session-store";
import type { AuthUser, PaginationMeta, UserRole } from "@/lib/types";

const roles: UserRole[] = ["ADMIN", "TECHNICIAN", "CUSTOMER"];
const searchSchema = z.object({
  search: z.string().trim().max(100, "Search must be 100 characters or fewer."),
  role: z.union([z.enum(roles as [UserRole, ...UserRole[]]), z.literal("")]),
});
const roleSchema = z.object({
  role: z.enum(roles as [UserRole, ...UserRole[]]),
});
type SearchValues = z.infer<typeof searchSchema>;
type RoleValues = z.infer<typeof roleSchema>;

function UsersContent() {
  const currentUser = useSessionStore((state) => state.user);
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const pageValue = Number(params.get("page") ?? "1");
  const page =
    Number.isInteger(pageValue) && pageValue >= 1 && pageValue <= 100000
      ? pageValue
      : 1;
  const search = (params.get("search") ?? "").slice(0, 100);
  const role = roles.find((value) => value === params.get("role"));
  const searchForm = useForm<SearchValues>({
    resolver: zodResolver(searchSchema),
    values: { search, role: role ?? "" },
  });
  const [editing, setEditing] = useState<AuthUser | null>(null);
  const roleForm = useForm<RoleValues>({
    resolver: zodResolver(roleSchema),
    values: { role: editing?.role ?? "CUSTOMER" },
  });
  const nextRole = useWatch({ control: roleForm.control, name: "role" });
  const queryClient = useQueryClient();
  const usersQuery = useQuery({
    queryKey: ["admin", "users", page, search, role],
    queryFn: ({ signal }) => {
      const query = new URLSearchParams({ page: String(page), limit: "10" });
      if (search) query.set("search", search);
      if (role) query.set("role", role);
      return apiGet<{ users: AuthUser[]; meta: PaginationMeta }>(
        `/api/v1/admin/users?${query}`,
        { signal },
      );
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
  const updateRole = useMutation({
    mutationFn: (values: RoleValues) =>
      apiPatch<AuthUser>(`/api/v1/admin/users/${editing?.id}/role`, {
        role: values.role,
      }),
    onSuccess: () => {
      toast.success("User role updated");
      setEditing(null);
      void queryClient.invalidateQueries();
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#17303b]">
      <DashboardHeader
        title="Users and roles"
        subtitle="Manage access to Gridline workspaces"
      />
      <main className="mx-auto max-w-[1200px] px-5 py-8">
        <h1 className="text-2xl font-bold">User directory</h1>
        <p className="mt-2 text-sm text-[#647980]">
          Search accounts and assign the right workspace role.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <form
            id="user-search-form"
            className="flex items-center gap-2"
            onSubmit={searchForm.handleSubmit(({ search }) =>
              navigate({ search, page: null }),
            )}
            noValidate
          >
            <input
              type="search"
              {...searchForm.register("search")}
              aria-label="Search by name or email"
              aria-invalid={!!searchForm.formState.errors.search}
              placeholder="Search name or email"
              className="h-11 rounded-xl border border-[#dde8e4] bg-white px-4"
            />
            {searchForm.formState.errors.search && (
              <span className="text-xs text-[#8d302a]">
                {searchForm.formState.errors.search.message}
              </span>
            )}
          </form>
          <select
            aria-label="Filter by role"
            {...searchForm.register("role", {
              onChange: (event) =>
                navigate({ role: event.target.value, page: null }),
            })}
            className="h-11 rounded-xl border border-[#dde8e4] bg-white px-4"
          >
            <option value="">All roles</option>
            {roles.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <Button
            type="submit"
            form="user-search-form"
            className="h-11 rounded-xl px-4"
          >
            Search
          </Button>
        </div>
        <section
          className="mt-5 rounded-[14px] bg-white p-5"
          aria-label="Users"
        >
          {usersQuery.isPending && (
            <output className="block space-y-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-16 animate-pulse rounded-xl bg-[#edf3f0]"
                />
              ))}
            </output>
          )}
          {usersQuery.isError && (
            <div role="alert">
              Could not load users. {usersQuery.error.message}{" "}
              <button
                type="button"
                className="underline"
                onClick={() => usersQuery.refetch()}
              >
                Retry
              </button>
            </div>
          )}
          {usersQuery.data?.users.length === 0 && (
            <p className="py-8 text-center text-[#647980]">
              No users match these filters.
            </p>
          )}
          {usersQuery.data && usersQuery.data.users.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead className="border-b border-[#dde8e4] text-xs uppercase tracking-wide text-[#647980]">
                  <tr>
                    <th className="py-3 pr-4">Name</th>
                    <th className="py-3 pr-4">Email</th>
                    <th className="py-3 pr-4">Role</th>
                    <th className="py-3 pr-4">Joined</th>
                    <th className="py-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {usersQuery.data.users.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b border-[#edf3f0] last:border-0"
                    >
                      <td className="py-4 pr-4 font-semibold">
                        {user.name}
                        {user.id === currentUser?.id ? " (you)" : ""}
                      </td>
                      <td className="py-4 pr-4 text-[#647980]">{user.email}</td>
                      <td className="py-4 pr-4">{user.role}</td>
                      <td className="py-4 pr-4">
                        {user.createdAt
                          ? new Intl.DateTimeFormat("en-BD", {
                              dateStyle: "medium",
                            }).format(new Date(user.createdAt))
                          : "—"}
                      </td>
                      <td className="py-4">
                        <Button
                          variant="outline"
                          disabled={user.id === currentUser?.id}
                          onClick={() => {
                            setEditing(user);
                          }}
                        >
                          Change role
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        {usersQuery.data && (
          <nav
            aria-label="User pages"
            className="mt-4 flex items-center justify-between text-sm"
          >
            <span>
              {usersQuery.data.meta.total} users · Page {page}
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
                disabled={page >= usersQuery.data.meta.totalPages}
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
              className="w-full max-w-md rounded-2xl bg-white p-6"
              onSubmit={roleForm.handleSubmit((values) =>
                updateRole.mutate(values),
              )}
              noValidate
            >
              <h2 className="text-xl font-bold">Change role</h2>
              <p className="mt-2 text-sm text-[#647980]">
                {editing.name} · {editing.email}
              </p>
              <p className="mt-2 text-sm text-[#647980]">
                Confirm the new role before saving. This changes the user’s
                access to Gridline workspaces.
              </p>
              <label
                htmlFor="new-role"
                className="mt-5 block text-sm font-semibold"
              >
                New role
              </label>
              <select
                id="new-role"
                {...roleForm.register("role")}
                className="mt-2 h-11 w-full rounded-xl border border-[#dde8e4] px-3"
              >
                {roles.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              {roleForm.formState.errors.role && (
                <p className="mt-2 text-sm text-[#8d302a]">
                  {roleForm.formState.errors.role.message}
                </p>
              )}
              <div className="mt-6 flex gap-2">
                <Button
                  type="submit"
                  disabled={
                    nextRole === editing.role ||
                    updateRole.isPending ||
                    editing.id === currentUser?.id
                  }
                >
                  Save role
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditing(null)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}

export default function UsersClient() {
  return (
    <Suspense fallback={<output className="block p-8">Loading users…</output>}>
      <UsersContent />
    </Suspense>
  );
}
