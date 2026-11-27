import { apiGet, apiPatch } from "@/lib/api-client";
import type {
  AdminDashboardStats,
  Area,
  AreaListData,
  AuthUser,
  OutageReport,
  OutageReportListData,
  ScheduleListData,
  ScheduleStatus,
} from "@/lib/types";

export async function fetchAllAreas(signal?: AbortSignal): Promise<Area[]> {
  const areas: Area[] = [];
  let page = 1;
  let totalPages = 1;

  do {
    const result = await apiGet<AreaListData>(
      `/api/v1/areas?page=${page}&limit=100`,
      { signal, authenticated: false },
    );
    areas.push(...result.areas);
    totalPages = result.meta.totalPages;
    page += 1;
  } while (page <= totalPages);

  return areas;
}

export function fetchArea(areaId: string, signal?: AbortSignal) {
  return apiGet<Area>(`/api/v1/areas/${areaId}`, {
    signal,
    authenticated: false,
  });
}

export function fetchSchedules(
  filters: {
    page: number;
    limit: number;
    areaId?: string;
    status?: ScheduleStatus;
  },
  signal?: AbortSignal,
) {
  const params = new URLSearchParams({
    page: String(filters.page),
    limit: String(filters.limit),
  });
  if (filters.areaId) {
    params.set("areaId", filters.areaId);
  }
  if (filters.status) {
    params.set("status", filters.status);
  }

  return apiGet<ScheduleListData>(`/api/v1/schedules?${params.toString()}`, {
    signal,
  });
}

export function fetchOutageReports(
  filters: {
    page: number;
    limit: number;
    search?: string;
    status?: string;
    areaId?: string;
    priority?: string;
  },
  signal?: AbortSignal,
) {
  const params = new URLSearchParams({
    page: String(filters.page),
    limit: String(filters.limit),
  });
  if (filters.search) params.set("search", filters.search);
  if (filters.status) params.set("status", filters.status);
  if (filters.areaId) params.set("areaId", filters.areaId);
  if (filters.priority) params.set("priority", filters.priority);
  return apiGet<OutageReportListData>(
    `/api/v1/outage-reports?${params.toString()}`,
    { signal },
  );
}

export function fetchOutageReport(id: string, signal?: AbortSignal) {
  return apiGet<OutageReport>(`/api/v1/outage-reports/${id}`, { signal });
}

export function fetchMyProfile(signal?: AbortSignal) {
  return apiGet<AuthUser>("/api/v1/users/me", { signal });
}

export function updateMyProfile(input: {
  name: string;
  phone: string | null;
  areaId: string | null;
}) {
  return apiPatch<AuthUser>("/api/v1/users/me", input);
}

export function fetchAdminDashboardStats(signal?: AbortSignal) {
  return apiGet<AdminDashboardStats>("/api/v1/admin/dashboard-stats", {
    signal,
  });
}
