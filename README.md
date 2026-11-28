# Gridline frontend

Next.js 16 App Router frontend for customer, technician, and administrator workspaces.

## Local setup

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Set `NEXT_PUBLIC_API_URL` to the backend origin. Browser requests use `/api/v1/*` on the frontend origin; the Next.js rewrite forwards them to the backend. This lets the backend's `Secure`, `HttpOnly` refresh cookie remain on the frontend origin with its `/api/v1/auth/refresh-token` path. The access token is saved in tab scoped session storage so page reloads can restore the session; it is cleared on logout or session expiry. The refresh token stays in the HttpOnly cookie and must not be put in browser storage.

On Vercel, set `NEXT_PUBLIC_API_URL` for the frontend project and rebuild after changing it. The backend remains responsible for validating access tokens and authorizing every API request. The frontend's route guards are for navigation and presentation.

## Google Sign-In

Create a Google OAuth **Web application** client. In Google Cloud Console, add these authorized JavaScript origins:

- `http://localhost:3000`
- `https://load-shedding-frontend-assignment-7.vercel.app`

Add any additional preview or custom-domain origins that will show the Google button. Set the same client ID in the frontend as `NEXT_PUBLIC_GOOGLE_CLIENT_ID` and in the backend as `GOOGLE_CLIENT_ID`. The Google Identity Services button returns an ID token, which the frontend sends to `POST /api/v1/auth/google`. The backend validates the token and returns the app session. This flow does not need a Google redirect URI. Configure the OAuth consent screen and test users in Google Cloud as required by that project's publishing status. Do not commit client credentials or `.env.local`.

## Assessment demo login

The login page displays Admin, Technician, and Customer buttons when `NEXT_PUBLIC_DEMO_MODE=true`. The buttons remain disabled unless `NEXT_PUBLIC_DEMO_BACKEND_ENABLED=true` is also set. Enable both only for an isolated assessment backend that implements `POST /api/v1/auth/demo` with a `{ "role": "ADMIN" | "TECHNICIAN" | "CUSTOMER" }` body, returns the standard auth response, and issues the same HttpOnly refresh cookie as normal login. The backend must own the demo accounts and determine the authenticated role. The frontend never includes demo passwords.

The backend checked on November 28, 2026 does **not** expose `/api/v1/auth/demo`; its deployed endpoint returned 404. Leave the backend-enabled flag false until that endpoint is implemented and verified in an isolated assessment environment. Do not enable public demo access to production data.

## Verification

```bash
pnpm exec tsc --noEmit
pnpm lint
pnpm build
```

Live Google login requires a configured Google Web Client ID and a real test account. Live demo login requires the backend endpoint described above. Browser checks should include login, refresh, logout, role guards, Back/Forward navigation, and mobile layout on the deployed frontend.
