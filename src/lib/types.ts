import type { ReactNode } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";

export type LoginFormValues = {
  email: string;
  password: string;
};

export type RegisterFormValues = LoginFormValues & {
  name: string;
  confirmPassword: string;
};

export type UserRole = "ADMIN" | "TECHNICIAN" | "CUSTOMER";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string | null;
  areaId?: string | null;
  createdAt?: string;
};

export type AuthSession = {
  accessToken: string;
  user: AuthUser;
};

export type ApiResponse<T> = {
  success: true;
  message: string;
  data: T;
};

export type ApiFieldError = {
  field: string;
  message: string;
};

export type ApiErrorResponse = {
  success: false;
  message: string;
  errors: ApiFieldError[];
};

export type AuthRequest =
  | ({ method: "login" } & LoginFormValues)
  | ({ method: "register" } & Omit<RegisterFormValues, "confirmPassword">)
  | { method: "google"; idToken: string }
  | { method: "demo"; role: UserRole };

export type AuthMode = "login" | "register";

export type AuthPageProps = {
  mode: AuthMode;
};

export type AuthLayoutProps = {
  children: ReactNode;
};

export type AuthFieldProps = {
  id: string;
  label: string;
  type: "email" | "password" | "text";
  autoComplete: string;
  placeholder: string;
  registration: UseFormRegisterReturn;
  error?: string;
  disabled?: boolean;
};

export type AuthPanelHeadingProps = {
  title: string;
  description: string;
};

export type AuthSubmitButtonProps = {
  pending: boolean;
  disabled?: boolean;
  label: string;
  pendingLabel: string;
};

export type AuthModeSwitchProps = {
  mode: AuthMode;
};

export type GoogleSignInButtonProps = {
  onCredential: (credential: string) => void;
  disabled?: boolean;
};

export type GoogleIdentity = {
  accounts: {
    id: {
      initialize: (options: {
        client_id: string;
        callback: (response: { credential: string }) => void;
      }) => void;
      renderButton: (
        element: HTMLElement,
        options: {
          type: string;
          theme: string;
          size: string;
          text: string;
          width: number;
        },
      ) => void;
    };
  };
};

declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

export type DashboardHeaderProps = {
  title: string;
  subtitle: string;
};

export type DashboardSection =
  | "overview"
  | "schedules"
  | "report"
  | "reports"
  | "profile"
  | "bills"
  | "payments";

export type DashboardSidebarProps = {
  activeItem?: DashboardSection;
};

export type MetricCardProps = {
  label: string;
  value: string;
  note: string;
};

export type ScheduleStatus =
  | "DRAFT"
  | "PUBLISHED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export type Schedule = {
  id: string;
  areaId: string;
  createdById: string;
  title: string;
  reason: string | null;
  startsAt: string;
  endsAt: string;
  status: ScheduleStatus;
  createdAt: string;
  updatedAt: string;
};

export type Area = {
  id: string;
  feederId: string;
  name: string;
  address: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type Payment = {
  id: string;
  userId: string;
  outageReportId: string | null;
  billId: string | null;
  amount: string | number;
  currency: string;
  gateway: string;
  gatewayTransactionId: string | null;
  status: "PENDING" | "PAID" | "FAILED" | "CANCELLED" | "REFUNDED";
  purpose: string;
  createdAt: string;
  updatedAt: string;
};

export type ScheduleListData = {
  schedules: Schedule[];
  meta: PaginationMeta;
};

export type AreaListData = {
  areas: Area[];
  meta: PaginationMeta;
};

export type OutageStatus =
  | "REPORTED"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "REJECTED";

export type OutagePriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type OutageReport = {
  id: string;
  areaId: string;
  reportedById: string;
  assignedTechnicianId: string | null;
  title: string;
  description: string;
  status: OutageStatus;
  priority: OutagePriority;
  reportedAt: string;
  assignedAt: string | null;
  resolvedAt: string | null;
  resolutionNote: string | null;
  createdAt: string;
  updatedAt: string;
};

export type OutageReportListData = {
  reports: OutageReport[];
  meta: PaginationMeta;
};

export type AdminDashboardStats = {
  totalUsers: number;
  totalZones: number;
  totalSchedules: number;
  totalReports: number;
  openReports: number;
  resolvedReports: number;
};

export type ProvidersProps = {
  children: ReactNode;
};
