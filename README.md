# POSTORA-MOBILE

# Postora Mobile (React Native / Expo)

Mobile app for Postora: **user side** (dashboard, invoices, settings) and **admin panel** (users, invoices, logs, feature flags). It talks to the same backend API as the web app.

## Setup

1. **Install dependencies** (from this `mobile` folder):

   ```bash
   npm install
   ```

2. **Configure API URL**

   - Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL` to your backend URL.
   - **Same machine:** `http://localhost:4000`
   - **Android emulator:** `http://10.0.2.2:4000`
   - **Physical device (Expo Go):** Your computer’s LAN IP, e.g. `http://192.168.1.100:4000`

3. **Start the backend** (from the repo’s `backend` folder) so the API is available.

4. **Run the app with Expo Go**

   ```bash
   npm start
   ```

   Then scan the QR code with Expo Go (Android) or the Camera app (iOS).

## User flow

- From the home screen choose **User login**.
- Sign in with **email + password** (same as web). You’ll be sent to a browser to complete sign-in; return to the app to land on the dashboard.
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

## Backend (mobile redirect)

The backend supports a mobile redirect for email/password login. The app sends `redirect_url: "postora://auth/callback"` so that after you complete sign-in in the browser, you’re redirected back into the app with the session token. No backend change is required beyond what’s already in `server.js` for `redirect_url`.

## CORS

The backend allows requests with no `Origin` (typical for mobile). If you deploy the backend elsewhere, ensure `CORS_EXTRA_ORIGINS` or your CORS config doesn’t block the mobile client.

## Project layout

- `App.tsx` – Root with auth/admin providers and navigation.
- `src/config.ts` – API URL and app scheme.
- `src/api.ts` – API client (user + admin endpoints).
- `src/storage.ts` – SecureStore for token and admin credentials.
- `src/context/` – Auth and admin context.
- `src/screens/` – All screens (user and admin).

Everything stays inside the `mobile` folder; the rest of the repo (frontend, backend) is unchanged.
