# GRIDLINE — Load Shedding & Power Management

GRIDLINE is a web application for managing electricity distribution, scheduled load shedding, unexpected power outages and electricity billing. It connects customers, technicians and administrators through dedicated workspaces, using a shared backend API.

This repository contains the frontend developed for Assignment 7. It communicates with the GRIDLINE backend developed for Assignment 6.

## Project links

| Resource | Link |
| --- | --- |
| Live frontend | [Visit GRIDLINE](https://load-shedding-frontend-assignment-7.vercel.app/) |
| Frontend repository | [GitHub](https://github.com/sumaiyakhondoker/Load-shedding-and-power-management-frontend) |
| Backend repository | [GitHub](https://github.com/sumaiyakhondoker/Load-shedding-and-power-management-backend) |
| Live backend | [Backend API](https://load-shedding-backend-assignment-6.vercel.app/) |

## Project overview

The application brings power distribution operations and customer services into one platform. Administrators organize the distribution network, publish load shedding schedules, assign outage reports and generate electricity bills. Technicians handle assigned repair tasks and update their progress. Customers view schedules, report outages, track repairs and pay their electricity bills through Stripe Checkout.

## Features

### Public website

- Home page with an overview of GRIDLINE and its services.
- About, Services, FAQ and Contact pages.
- Responsive navigation and authentication pages.
- Contact form with input validation and a copy-message action. Direct message delivery is not currently supported.

### Administrator workspace

- Dashboard with operational statistics, outage information and schedule summaries.
- User management and role assignment.
- Distribution zone, substation, feeder and area management.
- Multi-step schedule creation, editing and status management.
- Outage report review, technician assignment and rejection.
- Electricity tariff management and bill generation, editing and cancellation.
- Payment history and audit logs.
- Profile management.

### Customer workspace

- Personalized dashboard and profile management.
- View published load shedding schedules.
- Submit unexpected outage reports and track their progress.
- View electricity bills, meter readings, consumption and payable amounts.
- Pay eligible bills through Stripe Checkout and view payment history.
- Review payment results on dedicated success and cancellation pages.

### Technician workspace

- Dashboard showing assigned outage reports.
- Review report details and start assigned repair work.
- Resolve reports with a resolution note.
- View load shedding schedules and manage profile information.


## Screenshots

### Homepage
![Homepage](./screenshots/homepage.PNG)

### Admin Dashboard
![Admin Dashboard](./screenshots/admin-dashboard.png)

### Load Shedding Schedule Management
![Schedule Management](./screenshots/schedule.png)

### Customer Electricity Billing
![Customer Billing](./screenshots/billing.png)

### Technician Dashboard
![Technician Dashboard](./screenshots/technician-dashboard.png)



## Main workflows

### Electricity distribution

The backend organizes the distribution network into a hierarchy. Administrators manage these resources through the infrastructure workspace.

```mermaid
flowchart TD
    Z[Distribution Zone] --> S[Substation]
    S --> F[Feeder]
    F --> A[Area]
```

### Load shedding schedule

1. An administrator selects an area and enters schedule information through the multi-step form.
2. The administrator reviews the details and creates a draft schedule.
3. The administrator publishes the schedule so customers and technicians can view it.
4. The administrator updates the schedule as the outage progresses.

The backend validates schedule times, conflicts and permitted status transitions.

### Unexpected outage report

```mermaid
flowchart LR
    A[Customer reports outage] --> B[Admin reviews report]
    B --> C[Technician assigned]
    C --> D[Repair in progress]
    D --> E[Resolved]
    B --> F[Rejected]
```

Customers can follow the status of their own reports. Technicians work on reports assigned to them, while administrators oversee the reporting process.

### Electricity billing and payment

1. An administrator configures an electricity tariff and selects a customer.
2. The administrator enters billing information and meter readings. The form previews consumption and charges before submission.
3. The backend generates the bill and the customer can view it in their dashboard.
4. The customer selects the payment action, which requests a Stripe Checkout session from the backend.
5. Stripe hosts the checkout page and returns the customer to GRIDLINE.
6. The frontend retrieves the payment status from the backend and refreshes the relevant billing and payment data.

Payments use Stripe Test Mode for assessment. The backend verifies payment events and is responsible for settling the payment and bill. Returning to the success page alone does not prove that payment succeeded. Leaving Checkout can leave a payment pending until the session is resolved or expires.

## Technology stack

| Technology | Purpose |
| --- | --- |
| Next.js 16 (App Router) | Routing, layouts, server and client components, API rewrites |
| React 19 | User interface and interactive components |
| TypeScript | Type-safe application code |
| Tailwind CSS 4 | Responsive styling |
| shadcn/ui and Base UI | Reusable UI primitives |
| Lucide React | Icons |
| TanStack Query | API fetching, mutations, caching and query invalidation |
| Zustand | Shared navigation and session state |
| React Hook Form | Form state and submission |
| Zod | Schema-based validation |
| Sonner | Toast notifications |
| Google Identity Services | Google sign-in |
| Stripe Checkout | Hosted electricity bill payment |
| Biome | Linting and formatting |
| pnpm | Package management |
| Vercel | Frontend deployment |

The frontend communicates with the separate GRIDLINE backend through its REST API.

## Application architecture

```mermaid
flowchart LR
    U[Browser] --> N[Next.js frontend]
    N --> R[Same-origin API rewrite]
    R --> B[Express REST API]
    B <--> S[Stripe]
    U --> C[Stripe Checkout]
```

Browser API requests use `/api/v1/*` on the frontend origin. The rewrite configured in `next.config.ts` forwards these requests to the backend origin specified by `NEXT_PUBLIC_API_URL`.

The application uses server components for suitable page and layout responsibilities and client components for interactive dashboards, forms and authentication. TanStack Query handles server state, while Zustand supports shared client state. Loading indicators, skeletons, empty states and error feedback are provided across application views; several list pages synchronize filters and pagination with URL parameters.

## Authentication and authorization

GRIDLINE supports email/password registration and login, Google sign-in and configurable one-click assessment login for all three roles.

| Role | Workspace | Responsibilities |
| --- | --- | --- |
| ADMIN | `/admin` | Manage infrastructure, schedules, users, reports, tariffs and bills |
| CUSTOMER | `/dashboard` | View schedules, report outages, track repairs and pay bills |
| TECHNICIAN | `/technician` | Review assigned reports and update repair progress |

Public registration creates customer accounts. The backend validates JWT access tokens and enforces role permissions and resource ownership. The frontend restores sessions using the backend-issued HttpOnly refresh cookie and stores the access token in tab-scoped session storage.

The Next.js `proxy.ts` uses a short-lived role hint to assist navigation redirects. This hint is not an authenticated session or a security boundary. The client-side `RoleGuard` checks the restored session, and the backend remains the authority for API access.

## Application routes

| Workspace | Main routes |
| --- | --- |
| Public | `/`, `/about`, `/services`, `/contact`, `/faq` |
| Authentication | `/login`, `/register` |
| Admin | `/admin`, `/admin/users`, `/admin/infrastructure`, `/admin/schedules`, `/admin/schedules/new`, `/admin/outage-reports`, `/admin/tariffs`, `/admin/bills`, `/admin/bills/new`, `/admin/bills/[id]`, `/admin/payments`, `/admin/audit-logs`, `/admin/profile` |
| Customer | `/dashboard`, `/dashboard/schedules`, `/dashboard/reports`, `/dashboard/reports/new`, `/dashboard/reports/[id]`, `/dashboard/bills`, `/dashboard/bills/[id]`, `/dashboard/payments`, `/dashboard/profile` |
| Technician | `/technician`, `/technician/reports/[id]`, `/technician/schedules`, `/technician/profile` |
| Payment results | `/payment/success`, `/payment/cancel` |

## Project structure

```text
src/
├── app/                      # App Router pages and layouts
│   ├── admin/                # Administrator workspace
│   ├── dashboard/            # Customer workspace
│   ├── technician/           # Technician workspace
│   ├── payment/              # Checkout result pages
│   ├── login/                # Login page
│   ├── register/             # Registration page
│   ├── providers.tsx         # Query and session providers
│   ├── loading.tsx           # Shared route loading UI
│   ├── error.tsx             # Error boundary
│   └── not-found.tsx         # Custom not-found page
├── components/
│   ├── auth/                 # Authentication forms and role guard
│   ├── billing/              # Bills, tariffs and payment components
│   ├── dashboard/            # Shared workspace navigation and headers
│   ├── landing/              # Landing page components
│   ├── public/               # Public page components
│   └── ui/                   # Shared UI components
├── lib/                      # API client, types, stores and utilities
└── proxy.ts                  # Navigation redirects based on role hint
```

## Getting started

### Prerequisites

- Node.js compatible with the project's Next.js version.
- pnpm (the repository specifies `12.23.0`).
- Access to a running GRIDLINE backend.

### Installation

```bash
git clone https://github.com/sumaiyakhondoker/Load-shedding-and-power-management-frontend.git
cd Load-shedding-and-power-management-frontend
pnpm install
cp .env.example .env.local
```

Configure `.env.local`:

```env
NEXT_PUBLIC_API_URL=https://load-shedding-backend-assignment-6.vercel.app
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
NEXT_PUBLIC_DEMO_MODE=false
NEXT_PUBLIC_DEMO_BACKEND_ENABLED=false
```

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend origin, without the `/api/v1` suffix |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth web application client ID |
| `NEXT_PUBLIC_DEMO_MODE` | Enables the assessment demo login UI |
| `NEXT_PUBLIC_DEMO_BACKEND_ENABLED` | Enables demo login requests when the backend supports them |

Start the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Google sign-in setup

Create a Google OAuth web application client and configure the authorized JavaScript origins for your local and deployed frontend. Use the same client ID for `NEXT_PUBLIC_GOOGLE_CLIENT_ID` on the frontend and `GOOGLE_CLIENT_ID` on the backend. The frontend sends the Google ID token to `/api/v1/auth/google` for backend verification. No Google redirect URI is required for this ID-token flow.

### Demo login setup

For an isolated assessment environment, set both frontend demo flags to `true` and configure the dedicated demo accounts on the backend. The backend must enable demo mode, seed the accounts and expose `/api/v1/auth/demo`. Confirm all three buttons work before sharing the assessment deployment. Demo passwords and other secrets must not be committed to the frontend repository.

## Available commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start development server |
| `pnpm build` | Create production build |
| `pnpm start` | Run production build |
| `pnpm lint` | Run Biome checks |
| `pnpm format` | Format source code |
| `pnpm exec tsc --noEmit` | Check TypeScript types |

## API integration

The main backend API groups used by the frontend are listed below. Protected requests use the authenticated session and are subject to backend permissions.

| API group | Purpose |
| --- | --- |
| `/api/v1/auth` | Registration, login, Google sign-in, demo login, refresh and logout |
| `/api/v1/users` | Current user profile |
| `/api/v1/admin` | User administration, statistics and audit logs |
| `/api/v1/distribution-zones` | Distribution zones |
| `/api/v1/substations` | Substations |
| `/api/v1/feeders` | Feeders |
| `/api/v1/areas` | Areas |
| `/api/v1/schedules` | Load shedding schedules |
| `/api/v1/outage-reports` | Outage reporting, assignment and repair status |
| `/api/v1/tariffs` | Electricity tariffs |
| `/api/v1/bills` | Bill management and customer bills |
| `/api/v1/payments` | Checkout initiation, payment history and payment status |

The Stripe webhook is handled by the backend and is not called directly by the frontend. See the backend repository for backend-specific configuration and API details.

## Deployment

The frontend is deployed on Vercel. To deploy another instance, import this repository into Vercel, configure the environment variables and deploy using the Next.js framework preset. Configure the backend's trusted frontend origin and Stripe success/cancel URLs to match the deployed frontend. Rebuild after changing public environment variables.

## Verification checklist

Before an assessment or deployment, run the type check, lint and production build. Then verify the following on the live application:

- [ ] Email/password login, Google sign-in and all three demo logins.
- [ ] Session restoration, logout and role-based navigation.
- [ ] Infrastructure creation, editing and deletion.
- [ ] Schedule creation, publication and customer visibility.
- [ ] Customer outage submission, admin assignment and technician resolution.
- [ ] Tariff configuration, bill generation and customer bill visibility.
- [ ] Stripe test payment, backend-confirmed payment status and updated bill.
- [ ] Checkout cancellation and payment history.
- [ ] Form validation, API errors, loading and empty states.
- [ ] Search, filtering, pagination and mobile responsiveness.
