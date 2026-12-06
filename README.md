# LowCost

LowCost is a UK-first consumer application for iOS, Android and web. The Expo SDK 58 frontend includes BeforePay, ParkFree, NoScam and FreeInstead. M2 adds a FastAPI and PostgreSQL/PostGIS foundation. Live feature data is unavailable until approved sources are connected.

## Start the full app locally

Requirements are Node.js and npm, Python 3.13 or 3.14, and a running Docker Compose installation. M2 was verified with Python 3.14.0 and PostgreSQL 18.6 with PostGIS 3.6.4. The pinned PostGIS image uses AMD64 and runs under Docker Desktop emulation on Apple Silicon.

From the repository root, install the dependencies and create local configuration:

```sh
npm ci
python3 -m venv backend/.venv
backend/.venv/bin/python -m pip install -r backend/requirements.lock
cp -n .env.example .env
python3 - <<'PY'
import os
from pathlib import Path
from secrets import token_urlsafe

target = Path("backend/.env")
if not target.exists():
    contents = Path("backend/.env.example").read_text()
    contents = contents.replace("REPLACE_OWNER_PASSWORD", token_urlsafe(32))
    contents = contents.replace("REPLACE_APP_PASSWORD", token_urlsafe(32))
    with os.fdopen(os.open(target, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "w") as file:
        file.write(contents)
PY
```

Start the dedicated database, apply the migration as its owner and grant minimal permissions to the API runtime role:

```sh
docker compose --env-file backend/.env -f backend/compose.yaml up -d --wait db
cd backend
.venv/bin/alembic upgrade head
.venv/bin/python -m app.db.local
.venv/bin/python -m uvicorn app.main:create_app --factory --host 127.0.0.1 --port 8000 --no-access-log --no-proxy-headers
```

In another terminal at the repository root, run `npm run web`. Use `npm run ios` or `npm run android` for a configured simulator or emulator. Settings shows API connectivity. The platform URLs in the root `.env` are public configuration. Web and the iPhone simulator use loopback. The Android emulator reaches the host using `10.0.2.2`. A physical device needs a reachable API address and suitable host binding and network policy. Only add exact local web origins to `LOWCOST_CORS_ORIGINS`. Production clients should use HTTPS.

The database binds only to host loopback on port 55432 and stores data in the `lowcost-m2_lowcost_database` Docker volume. To stop it without removing its data, run `docker compose --env-file backend/.env -f backend/compose.yaml stop db` from the repository root. An existing PostgreSQL server can be used with a dedicated LowCost database, PostGIS binaries, a migration owner and a restricted runtime role. The local provisioning helper is limited to the Compose configuration.

## API

Interactive OpenAPI documentation is at `http://127.0.0.1:8000/docs`. Errors carry a request ID, a stable code, a safe message, and a retryable flag.

| Endpoint | M2 behaviour |
|---|---|
| `GET /healthz` and `GET /readyz` | Process liveness and database schema readiness |
| `GET /api/v1/coverage` | Coverage for all tools or one `module`, currently unavailable |
| `GET /api/v1/before-pay/search` | Validated query, explicit 503 while sources are unavailable |
| `POST /api/v1/park-free/search` | Validated destination or coordinates, offset-aware arrival and bounded stay; explicit 503 |
| `POST /api/v1/no-scam/check-url` | Validated URL and consent, 200 inconclusive with no lookup, network fetch or raw input storage |
| `GET /api/v1/free-instead/search` | Validated query, explicit 503 while the catalogue is unavailable |
| `POST /api/v1/reports` | Disabled by default. Explicitly enabled development instances can return a pending receipt for a structured correction. Optional free text is discarded. |

Keep both `.env` files local. Disable access logs and proxy-header trust for direct local use. Single-process rate limits are foundational controls. Configure trusted ingress, shared rate limiting, and report deletion and moderation before opening a public endpoint.

## Verification

From the repository root:

```sh
npm run typecheck
npm run build:web
npx playwright install chromium
npm run test:navigation
npm audit
npx expo install --check
```

The navigation suite builds a fresh static export. Set `LOWCOST_BROWSER_CHANNEL=chrome` to use a locally installed Chrome.

To run backend tests, create a dedicated empty test database. Run from the repository root:

```sh
docker compose --env-file backend/.env -f backend/compose.yaml exec -T db createdb -U lowcost lowcost_test_m2
cd backend
.venv/bin/python - <<'PY'
import os
import sys
from sqlalchemy.engine import make_url
from app.core.config import Settings

owner = make_url(Settings().migration_database_url.get_secret_value())
os.environ["LOWCOST_TEST_DATABASE_URL"] = owner.set(database="lowcost_test_m2").render_as_string(hide_password=False)
os.execv(sys.executable, [sys.executable, "-m", "pytest", "-q"])
PY
.venv/bin/alembic check
```

Create the test database once. Tests accept only a loopback target named `lowcost_test_*`, apply and reverse the application schema there, and preserve the PostGIS extension. Running `.venv/bin/python -m pytest -q` without a test DSN runs the backend suite with database tests skipped.

## Project structure

- `backend/app/` contains the FastAPI entry point, four feature modules, shared HTTP and configuration code, and database models.
- `backend/migrations/` contains Alembic migrations. `backend/tests/` contains API and migration tests.
- `src/services/` contains the typed API client and shared connectivity state. `src/app/` contains Expo routes.
- `src/components/`, `src/navigation/`, and `src/theme/` contain the UI shell and design system. `tests/` contains browser navigation tests.

See [M2 decisions and verification](docs/Software-Design.md#m2-foundation) and [development standards](AGENTS.md).
