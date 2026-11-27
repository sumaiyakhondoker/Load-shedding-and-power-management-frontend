This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Gridline API and session configuration

Set `NEXT_PUBLIC_API_URL` to the backend origin. The frontend keeps the access
token in memory and uses the backend's HttpOnly refresh-token cookie; do not
add a refresh token to browser storage or JavaScript.

The login page's three demo buttons are shown only when
`NEXT_PUBLIC_DEMO_MODE=true`. Configure these public build-time variables with
dedicated, restricted assessment accounts:

- `NEXT_PUBLIC_DEMO_ADMIN_EMAIL` and `NEXT_PUBLIC_DEMO_ADMIN_PASSWORD`
- `NEXT_PUBLIC_DEMO_TECHNICIAN_EMAIL` and
  `NEXT_PUBLIC_DEMO_TECHNICIAN_PASSWORD`
- `NEXT_PUBLIC_DEMO_CUSTOMER_EMAIL` and
  `NEXT_PUBLIC_DEMO_CUSTOMER_PASSWORD`

These credentials are included in browser code. Never set them in a production
deployment or use a real administrator account. The backend `main` branch only
contains an environment-configured admin seeder; it does not provide dedicated
demo technician and customer accounts. Create appropriately restricted demo
accounts in an isolated assessment environment before enabling the buttons.

The backend currently issues its refresh cookie with `SameSite=Lax` and allows
credentials only from its configured `app_url` origin. Prefer same-site frontend
and backend hosting. If production requires cross-site cookie requests, the
backend must issue the refresh cookie with `SameSite=None; Secure` and keep
credentialed CORS restricted to the exact frontend origin. Frontend fetch
settings cannot override browser cookie policy.
