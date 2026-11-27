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

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export type AuthSession = {
  accessToken: string;
  user: AuthUser;
};

export type AuthResponse = {
  success: boolean;
  message?: string;
  data?: AuthSession;
};

export type AuthRequest =
  | ({ method: "login" } & LoginFormValues)
  | ({ method: "register" } & Omit<RegisterFormValues, "confirmPassword">)
  | { method: "google"; idToken: string };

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

export type DashboardSection = "overview" | "schedules";

export type DashboardSidebarProps = {
  activeItem?: DashboardSection;
};

export type MetricCardProps = {
  label: string;
  value: string;
  note: string;
};

export type ScheduleStatus = "Published" | "Draft" | "In progress";

export type ScheduleFilterStatus = "all" | Exclude<ScheduleStatus, "Draft">;

export type ScheduleDateRange = "7" | "30" | "all";

export type ScheduleItem = {
  id: string;
  area: string;
  feeder: string;
  title: string;
  date: string;
  dateLabel: string;
  timeLabel: string;
  status: ScheduleStatus;
};

export type ScheduleRowProps = {
  title: string;
  detail: string;
  status: ScheduleStatus;
};

export type ProvidersProps = {
  children: ReactNode;
};
