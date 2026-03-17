# App icon and splash

To use the Postora logo as the **app icon** on the device:

1. Export `public/favicon.svg` as a **1024×1024 PNG** (e.g. `icon.png`).
2. Save it here as `assets/icon.png`.
3. In `app.json`, set `expo.icon` to `"./assets/icon.png"`.

For a **splash screen image**, add `assets/splash.png` and set `expo.splash.image` to `"./assets/splash.png"` in `app.json`.

The in-app logo is already using the favicon via `src/components/PostoraIcon.tsx`.
