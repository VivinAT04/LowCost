# LowCost

LowCost is a cross-platform consumer application in early development. The M1 preview provides a shared shell for iOS, Android, and web using Expo SDK 58, React Native, TypeScript, and Expo Router. It includes a branded Home screen, Explore, Saved, Settings, and availability screens for BeforePay, ParkFree, NoScam, and FreeInstead. Light, Dark, and System appearance settings apply for the current session. FastAPI and PostgreSQL are planned for the backend.

## Getting started

Use Node.js and npm. The scaffold has been verified with Node.js 26.3 and npm 11.16.

```sh
npm ci
npm run web
```

Open the local URL printed by Expo. To start on an iOS simulator or Android emulator, configure the corresponding native development tools and run `npm run ios` or `npm run android`.

## Local checks

```sh
npm run typecheck
npm run build:web
```

The web build exports static files to `dist/`. Run `npx playwright install chromium` once, then run `npm run test:navigation` to build a fresh web export and test it. If Chrome is already installed, run `LOWCOST_BROWSER_CHANNEL=chrome npm run test:navigation` to use it.

Run `npm audit` to check the lockfile for known advisories and `npx expo install --check` to verify Expo dependency alignment. See the [M1 review in the Software Design Document](docs/Software-Design.md#m1-review) for verification evidence and remaining checks.

## Project structure

- `src/app/` contains the Expo Router layout and route entry points.
- `src/components/`, `src/navigation/`, and `src/theme/` contain the shared shell, destinations, and appearance settings.
- `src/features/` contains screen content and `tests/` contains browser navigation tests.
- `app.json` defines the Expo configuration for all three platforms.
- `AGENTS.md` documents development standards and where to place feature code, shared modules, and future backend code.
