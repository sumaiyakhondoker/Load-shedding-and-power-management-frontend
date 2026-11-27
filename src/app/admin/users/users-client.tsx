"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { useSession } from "@/components/auth/session-provider";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Button } from "@/components/ui/button";
import { apiGet, apiPatch } from "@/lib/api-client";
import type { AuthUser, PaginationMeta, UserRole } from "@/lib/types";

const roles: UserRole[] = ["ADMIN", "TECHNICIAN", "CUSTOMER"];

function UsersContent() {
  const { user: currentUser } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const pageValue = Number(params.get("page") ?? "1");
  const page =
    Number.isInteger(pageValue) && pageValue >= 1 && pageValue <= 100000
      ? pageValue
      : 1;
  const search = (params.get("search") ?? "").slice(0, 100);
  const [searchDraft, setSearchDraft] = useState(search);
  const role = roles.find((value) => value === params.get("role"));
  const [editing, setEditing] = useState<AuthUser | null>(null);
  const [nextRole, setNextRole] = useState<UserRole>("CUSTOMER");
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
    mutationFn: () =>
      apiPatch<AuthUser>(`/api/v1/admin/users/${editing?.id}/role`, {
        role: nextRole,
      }),
    onSuccess: () => {
      toast.success("User role updated");
      setEditing(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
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
        <div className="mt-6 flex flex-wrap gap-3">
          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              navigate({ search: searchDraft.trim(), page: null });
            }}
          >
            <input
              type="search"
              maxLength={100}
              aria-label="Search by name or email"
              value={searchDraft}
              onChange={(event) => setSearchDraft(event.target.value)}
              placeholder="Search name or email"
              className="h-11 rounded-xl border border-[#dde8e4] bg-white px-4"
            />
            <Button type="submit">Search</Button>
          </form>
          <select
            aria-label="Filter by role"
            value={role ?? ""}
            onChange={(event) =>
              navigate({ role: event.target.value, page: null })
            }
            className="h-11 rounded-xl border border-[#dde8e4] bg-white px-4"
          >
            <option value="">All roles</option>
            {roles.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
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
          {usersQuery.data?.users.map((user) => (
            <article
              key={user.id}
              className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dde8e4] py-4 last:border-0"
            >
              <div>
                <h2 className="font-semibold">
                  {user.name}
                  {user.id === currentUser?.id ? " (you)" : ""}
                </h2>
                <p className="mt-1 text-sm text-[#647980]">
                  {user.email} · {user.role}
                </p>
              </div>
              <Button
                variant="outline"
                disabled={user.id === currentUser?.id}
                onClick={() => {
                  setEditing(user);
                  setNextRole(user.role);
                }}
              >
                Change role
              </Button>
            </article>
          ))}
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
            <div className="w-full max-w-md rounded-2xl bg-white p-6">
              <h2 className="text-xl font-bold">Change role</h2>
              <p className="mt-2 text-sm text-[#647980]">
                {editing.name} · {editing.email}
              </p>
              <label
                htmlFor="new-role"
                className="mt-5 block text-sm font-semibold"
              >
                New role
              </label>
              <select
                id="new-role"
                value={nextRole}
                onChange={(event) =>
                  setNextRole(event.target.value as UserRole)
                }
                className="mt-2 h-11 w-full rounded-xl border border-[#dde8e4] px-3"
              >
                {roles.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <div className="mt-6 flex gap-2">
                <Button
                  disabled={
                    nextRole === editing.role ||
                    updateRole.isPending ||
                    editing.id === currentUser?.id
                  }
                  onClick={() => updateRole.mutate()}
                >
                  Save role
                </Button>
                <Button variant="outline" onClick={() => setEditing(null)}>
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

export default function UsersClient() {
  return (
    <Suspense fallback={<output className="block p-8">Loading users…</output>}>
      <UsersContent />
    </Suspense>
  );
}
