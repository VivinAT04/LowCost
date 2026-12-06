# LowCost

LowCost is a cross-platform consumer application in early development. The current scaffold provides a shared starter screen for iOS, Android, and web using Expo SDK 58, React Native, TypeScript, and Expo Router. FastAPI and PostgreSQL are planned for the backend.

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

The web build exports static files to `dist/`.

## Project structure

- `src/app/` contains the Expo Router layout and route entry points.
- `app.json` defines the Expo configuration for all three platforms.
- `AGENTS.md` documents development standards and where to place feature code, shared modules, and future backend code.
