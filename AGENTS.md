# LowCost development standards

## Project structure

- Keep Expo Router layouts and route entry points in `src/app/`. Compose screens from there and move feature logic into `src/features/<feature>/` as features are added.
- Put reusable React Native UI in `src/components/`, the API boundary in `src/services/`, and small native utilities in `src/lib/`. Keep feature-specific code close to its feature.
- Keep FastAPI modules in `backend/app/modules/`, cross-cutting code in `backend/app/core/`, and SQLAlchemy models in `backend/app/db/`. Put schema changes in `backend/migrations/`.

## Implementation

- Use strict TypeScript. Prefer explicit types at module and API boundaries and validate external data before use.
- Build shared screens with React Native primitives. Use platform-specific files when platform APIs or behavior require them.
- Support safe areas, dynamic text sizing, and accessible labels and roles. Check keyboard navigation on web when adding interactive UI.
- Install Expo-managed dependencies with `npx expo install <package>` and keep `package-lock.json` in sync. Use `npm ci` for reproducible installs.
- Treat `EXPO_PUBLIC_*` values as public. Keep secrets out of the app bundle and source control.

- Use integer GBP pence, timezone-aware timestamps and parameterised SQL. Migrate with the schema owner and run the API with a restricted role.
- Keep backend validation aligned with OpenAPI. Use the shared error envelope and redact raw inputs, URLs, credentials and location from logs. NoScam must never connect to or resolve submitted URLs.
- Enable live data only through approved providers and verified coverage. Keep synthetic inputs within tests and do not collect free-text reports during M2.

## Local development and verification

- Run `npm ci` to install dependencies and `npm run web` to start the web preview.
- Use `npm run ios` and `npm run android` with the corresponding simulator or emulator configured.
- Run `npm run typecheck` and `npm run build:web` before handing off changes. Run `npm run test:navigation` against the web export for navigation or shell changes. Smoke-test changed routes and platform-specific behavior on the affected platforms.
- Use the isolated Compose database and the locked Python dependencies. Run Pytest with a disposable, dedicated `lowcost_test_*` database and run `alembic check` after model or migration changes. Follow the [local setup](README.md#start-the-full-app-locally).
- Get explicit owner approval before deploying, purchasing services, or pushing to GitHub.
