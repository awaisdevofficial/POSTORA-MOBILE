# POSTORA-MOBILE

# Postora Mobile (React Native / Expo)

Mobile app for Postora: **user side** (dashboard, invoices, settings) and **admin panel** (users, invoices, logs, feature flags). It talks to the same backend API as the web app.

## Setup

1. **Install dependencies** (from this `mobile` folder):

   ```bash
   npm install
   ```

2. **Configure environment**

   - Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_SUPABASE_URL`, and `EXPO_PUBLIC_SUPABASE_ANON_KEY` (use Supabase anon key). Restart Expo after changes (`npx expo start -c` if needed).
   - **Physical device (Expo Go):** Your computer’s LAN IP, e.g. `http://192.168.1.100:4000`

3. **Start the backend** (from the repo’s `backend` folder) so the API is available.

4. **Run the app with Expo Go**

   ```bash
   npm start
   ```

   Then scan the QR code with Expo Go (Android) or the Camera app (iOS).

## User flow

- **Sign up on the web only.** The mobile app does not offer signup; use the website to create an account, then sign in on mobile.
- From the home screen choose **Sign in** (user login).
- Sign in with **email + password**. If the backend returns tokens in the response, you stay in the app. Otherwise a browser tab may open to complete sign-in; after redirect back to the app you land on the dashboard.
- **Dashboard:** feature flags and generation status.
- **Invoices:** list of your invoices.
- **Settings:** sign out.

## Admin flow

- From the home screen choose **Admin panel**.
- Sign in with **admin email + API key** (from your `admins` table or env).
- **Dashboard:** user and invoice stats; sign out.
- **Users:** list, approve, ban, unban, extend.
- **Invoices:** list of all invoices.
- **Logs:** admin action logs.
- **Flags:** feature flags toggle.

## Backend: in-app login

Send `redirect_url: "postora://auth/callback"` in `POST /auth/login-email`. The backend should return `{ "access_token", "refresh_token" }` so the app stays in-app (no browser).

## CORS

The backend must allow requests from the app’s origin. If you see **“Failed to fetch”** in the browser (e.g. when using **Expo web** or a deployed web app), the server is likely blocking the request due to CORS.

- **Mobile (Expo Go):** Requests often have no `Origin`; ensure your CORS config allows missing/origin or `*`.
- **Web:** Allow the exact origin (e.g. `http://localhost:8081`, `https://your-app.vercel.app`). Set `Access-Control-Allow-Origin` to that origin (or `*` for public APIs) and allow `Content-Type`, `Authorization`, `X-Admin-Key`, `X-Admin-Email` in `Access-Control-Allow-Headers`. Allow `POST`, `GET`, `PATCH`, `PUT`, `DELETE` if you use them.

## Project layout

- `App.tsx` – Root with auth/admin providers and navigation.
- `src/config.ts` – API URL and app scheme.
- `src/api.ts` – API client (user + admin endpoints).
- `src/storage.ts` – SecureStore for token and admin credentials.
- `src/context/` – Auth and admin context.
- `src/screens/` – All screens (user and admin).

Everything stays inside the `mobile` folder; the rest of the repo (frontend, backend) is unchanged.
