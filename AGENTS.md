# LowCost development standards

## Project structure

- Keep Expo Router layouts and route entry points in `src/app/`. Compose screens from there and move feature logic into `src/features/<feature>/` as features are added.
- Put reusable React Native UI in `src/components/` and shared infrastructure such as an API client in `src/lib/` when needed. Keep feature-specific code close to its feature.
- Python FastAPI and PostgreSQL are planned. When backend work begins, keep service code and database migrations under `backend/`. Keep database access and server secrets on the backend.

## Implementation

- Use strict TypeScript. Prefer explicit types at module and API boundaries and validate external data before use.
- Build shared screens with React Native primitives. Use platform-specific files when platform APIs or behavior require them.
- Support safe areas, dynamic text sizing, and accessible labels and roles. Check keyboard navigation on web when adding interactive UI.
- Install Expo-managed dependencies with `npx expo install <package>` and keep `package-lock.json` in sync. Use `npm ci` for reproducible installs.
- Treat `EXPO_PUBLIC_*` values as public. Keep secrets out of the app bundle and source control.

## Local development and verification

- Run `npm ci` to install dependencies and `npm run web` to start the web preview.
- Use `npm run ios` and `npm run android` with the corresponding simulator or emulator configured.
- Run `npm run typecheck` and `npm run build:web` before handing off changes. Run `npm run test:navigation` against the web export for navigation or shell changes. Smoke-test changed routes and platform-specific behavior on the affected platforms.
- Get explicit owner approval before deploying, purchasing services, or pushing to GitHub.
