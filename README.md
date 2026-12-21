# Sisdial apps · Phase 0 demos

Clickable demos of the 3 Sisdial apps (mock data, no backend). Expo SDK 58 + Expo Router, pnpm monorepo.

| App | Folder | Live demo |
| --- | --- | --- |
| Sisdial (advertisers) | apps/user | https://sisdial-user-demo.vercel.app |
| Sisdial Franchise | apps/franchise | https://sisdial-franchise-demo.vercel.app |
| Sisdial Driver | apps/driver | https://sisdial-driver-demo.vercel.app |

Shared code: `packages/ui` (theme, animated components, map), `packages/core` (types, demo data, pricing rules).
All prices, tiers, areas and package prices marked SAMPLE in `packages/core/src/data.ts` are placeholders until the client confirms.

Demo login: any 10-digit number (or tap "Demo: fill"), OTP 123456.

## Run
    pnpm install
    cd apps/user && npx expo start --web

## Build web demo
    cd apps/<app> && EXPO_OFFLINE=1 npx expo export -p web   # output in dist/

Notes
- Map: MapLibre + free OpenFreeMap tiles (web only). Its worker ships as `public/maplibre-gl-worker.mjs`. Phase 1 swaps to Google Maps.
- Native (Android/iOS) builds are Phase 1; the map has a placeholder on native.
