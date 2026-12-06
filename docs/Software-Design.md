# LowCost — Software Design Document

Version 1.1 | M2 foundation

## 1. Scope and design status

Basis: LowCost PRD v1.0 and UI/UX specification v0.4. Confirmed product decisions: free UK-first application, iOS/Android/web, all four modules in first public release, public repository VivinAT04/LowCost. Preserve existing Expo scaffold (`src/app`, npm lockfile, existing AGENTS.md) and independent Git repository. Web scaffold has been verified by the founder; native testing remains pending. This SDD is a proposed implementation baseline, not evidence of working integrations or permission to deploy, purchase or publish changes.

Design priorities: shared code, low fixed cost, no compulsory account, traceable data, honest error states, privacy by default, modularity. All four modules are developed in the same release train. UK-first does not mean nationwide data coverage; disclose actual supported regions and retailers.

## 2. Architecture and design decisions

- One Expo/React Native/TypeScript client for iOS, Android and web, with Expo Router and platform-specific adapters as needed. Keep existing SDK and lockfile unless compatibility checks justify an upgrade.
- Python FastAPI modular monolith, versioned JSON REST API; Pydantic schemas, SQLAlchemy and Alembic migrations are implemented for M2. Select a supported Python version compatible with all dependencies; check the local environment rather than assume compatibility.
- PostgreSQL with PostGIS for spatial data. Use indexed geography points and bounded radius queries (ST_DWithin). Use managed PostgreSQL only after confirming extension support, backups and cost.
- Guest-first: local favourites, theme and confirmed/potential savings. No user accounts or cross-device synchronisation in v1. No raw NoScam input persisted by default. Use an interchangeable local storage adapter (native AsyncStorage or equivalent; browser storage behind same interface). Never store secrets in client storage.
- Feature services depend on repository and provider interfaces, not vendor SDKs directly. Keep provider-specific response models out of shared client contracts. Adapters can be disabled without disabling the rest of the application.
- Data refresh via a small separate scheduled job using the same backend code, not an always-running distributed queue. Start with bounded database caching and add infrastructure only if justified. No Redis, Kubernetes or microservices required initially.
- Prefer static web export if route behaviour supports it; verify the existing Expo configuration and deep links before choosing static hosting or a web server. Use a single backend endpoint for web and mobile. Native and browser map components may differ.
- Development, test/staging and production configurations are isolated. Production cannot enable synthetic fixtures, even on provider failure.

## 3. Repository layout (proposed)

```text
LowCost/
  src/
    app/                       # Expo Router routes and layouts only
    components/                # shared accessible controls and states
    theme/                     # design tokens, theme provider
    features/
      before-pay/
      park-free/
      no-scam/
      free-instead/
    services/                  # typed API client, storage, platform adapters
    types/                     # generated API contracts where practical
    tests/
  backend/
    app/
      main.py
      api/v1/                  # route wiring
      core/                    # settings, errors, logging, rate limits
      db/                      # sessions, models, repositories
      modules/
        before_pay/
        park_free/
        no_scam/
        free_instead/
      providers/               # external adapters
      jobs/                    # scheduled refresh/import tasks
    migrations/
    tests/
    pyproject.toml
    .env.example
  docs/
    Product-Requirements.md
    UI-UX-Design.md
    Software-Design.md
    decisions/                 # architectural decision records
    data-providers/            # terms, costs, provenance, approval records
  .github/workflows/
  .gitignore
  AGENTS.md
  README.md
  app.json
  package.json
  package-lock.json
```

Do not move the existing app into a new monorepo hierarchy just to match this tree. Thin route files should import features. Proposed paths: `/`, `/explore`, `/before-pay`, `/park-free`, `/no-scam`, `/free-instead`, `/saved`, `/settings`; result/detail paths use IDs, not private inputs in URL parameters. Results containing sensitive data must remain in ephemeral component state. Platform-specific files can be placed outside the router directory. Mobile bottom navigation and desktop sidebar share route definitions.

## 4. API contract

Base `/api/v1`; JSON; UTC ISO-8601 timestamps; GBP integer pence, never float currency. Stable opaque IDs; bounded pagination; schema validation. OpenAPI is the source of truth, with generated TypeScript types or CI-checked equivalent. Shared response metadata: `request_id`, `coverage`, `data_status` (fresh/stale/partial/unavailable), `sources` with source ID and timestamps, optional warnings. Error body: `error.code`, safe `error.message`, `request_id`, `retryable`. Return 400/422 for invalid input, 429 for rate limits, 503 for unavailable service; a valid empty result is 200. Do not expose exception traces or upstream credentials. An inconclusive NoScam check is a valid result, not a positive safety claim.

| Method and path | Request | Response purpose |
|---|---|---|
| GET /healthz | none | Liveness only; no secrets or provider internals |
| GET /readyz | none | Required dependency readiness; restrict detail |
| GET /api/v1/coverage | module optional | Real coverage and enabled capabilities |
| GET /api/v1/before-pay/search | q, cursor, limit | Matched product groups and offers, total-price completeness |
| GET /api/v1/before-pay/offers/{id} | offer ID | Offer, source, comparison details, approved retailer link |
| POST /api/v1/park-free/search | destination or lat/lon, arrival, duration_minutes, radius_m, free_only | Known parking sites, costs and eligibility; no occupancy claims |
| GET /api/v1/park-free/locations/{id} | site ID | Restrictions, source, update time, navigation location |
| POST /api/v1/no-scam/check-url | URL, privacy acknowledgement | Reputation result and limitations; no automatic URL fetch |
| GET /api/v1/free-instead/search | q, category, cursor, limit | Curated alternatives, free classification and limitations |
| GET /api/v1/free-instead/alternatives/{id} | alternative ID | Official URL, verification and comparison basis |
| POST /api/v1/reports | module, target_id optional, reason, bounded details | Receipt ID; moderation pending |

Message analysis runs locally by default; no server endpoint is necessary for text checks. If future remote analysis is justified, require a new privacy and security decision. Search query text and exact coordinates are not retained in application logs. POST for parking and URL analysis keeps these inputs out of request URLs; configure proxy/APM logs accordingly. No generic endpoint accepting arbitrary upstream URL destinations. All external links validate scheme and source; NoScam input links are never automatically opened.

Initial limits proposed: q 2–120 characters, limit 20 default / 50 maximum, parking radius <=20 km, duration 1–1440 minutes, URL <=2048 characters, local message input <=5000 characters, report details <=1000 characters. Revisit limits using actual provider contracts and usability tests. Configure provider timeouts, bounded retries with jitter for idempotent requests, per-client and global rate limits. Rate limiting must work across replicas before horizontal scaling. Do not trust arbitrary forwarded IP headers. Budget caps and provider kill switches are mandatory before paid calls.

## 5. Data model

Common provenance: source_id, source_record_id where available, source_url, observed_at, verified_at, expiry policy and status; retain only fields permitted by source terms. Unique source + external ID for idempotent imports. All timestamps timezone-aware. Database constraints enforce nonnegative prices, valid foreign keys, enums, and coordinate bounds. Use migrations, not manual production schema changes.

| Entity | Key fields and relationships |
|---|---|
| data_sources | id, name, official_url, licence_ref, coverage, freshness_policy, enabled; approval record separate from public response |
| retailers | id, name, approved_domains, source_id |
| products | id, canonical_name, brand, model, GTIN nullable, variant, condition |
| offers | id, product_id FK, retailer_id FK, source_id FK, item_price_pence, delivery_pence nullable, total_pence nullable, currency, offer_url, affiliate flag, observed_at, expires_at |
| parking_locations | id, name, address, geography(Point,4326), timezone, source_id FK, access_type, restrictions_status, verified_at; spatial GiST index |
| parking_rules | id, location_id FK, validity dates, applicable days and time intervals, max_stay_minutes nullable, access restrictions, charge schedule nullable, rule provenance; unknown distinct from unrestricted |
| alternatives | id, name, category, description, pricing_type, limitations, supported_platforms, official_url, source_id FK, verified_at, status |
| alternative_mappings | id, paid_product_or_category, alternative_id FK, match rationale, reviewer status |
| reports | id, module, target_id optional, category, sanitised details, submitted_at, moderation_status, expiry_at; restricted access |
| import_runs | id, source_id FK, status, started_at, finished_at, record counts, sanitised error code |

Relationships: product 1:N offers; retailer 1:N offers; parking location 1:N rules; paid product/category N:M alternatives via mappings; each imported record references source provenance. Separate staging and published state for curated entries and reports. No database table for submitted NoScam messages or URLs in v1. Optional provider reputation cache only if terms and privacy review explicitly permit; otherwise no cache. No user table required. Favourites/savings local records: local_id, module, target_id, minimal display snapshot, saved_at; savings entries have explicit comparison basis, pence, status (`potential`/`confirmed`), event ID and confirmation timestamp. Confirmation is user-initiated, idempotent; allow correction/deletion. Avoid saving full report content or precise user location in favourites.

## 6. Module designs and acceptance mapping

### BeforePay (BP-01–09)
1. Normalise search and retrieve permitted cached offers or adapter results. Use exact identifiers/model/variant/condition where possible; separate uncertain matches.
2. Compute complete total only when item and delivery charges are known, with currency GBP and applicable mandatory charges known; display incomplete prices separately. Sort comparable complete offers ascending; never imply a lowest market-wide price.
3. Savings = explicit reference total minus alternative total for comparable product and condition; if no reliable reference, show no saving. Keep negative differences as higher cost, not savings.
4. Display timestamp, retailer, coverage, currency, and affiliate disclosure before outbound action. Use verified retailer links; no in-app checkout.
5. Provider adapter interface `search_offers(query) -> normalized offers + source metadata`. Authorised feeds only. Store/update only within permitted freshness and caching limits; hide expired offers where appropriate.
Tests: exact model vs similar model, different variants/condition, unknown delivery, price sorting, stale feed, missing coverage, rate limiting, affiliate disclosure.

### ParkFree (PF-01–09)
1. Resolve destination through approved geocoder or optional device location; manual fallback when denied. No background tracking. Apply bounded radius search and GiST-backed distance query. Label straight-line distance unless routing data available.
2. Evaluate requested arrival plus entire stay in local UK time (`Europe/London` for pilot), using timezone-aware datetimes and documented DST handling. Arrival request uses offset-aware ISO timestamp. Calculate eligibility `eligible`, `ineligible`, or `unknown`; if restrictions conflict, unknown rather than assume free. Do not infer unrestricted parking from a missing maximum stay or charge.
3. Compute charge only if published rules support the full stay; `free`, `paid`, `unknown` distinct. Exclude known ineligible sites from eligible results; show unknown separately. No live vacancies without verified occupancy feed.
4. Display map plus equivalent accessible list, source and date, coverage and check-signs reminder; external navigation uses site coordinates only. Reports go to moderation.
5. Adapters `geocode(query)`, `import_sites(source)`, `map_view` (native/web). Candidate Aberdeen pilot data, council data and OSM; licence and verification outstanding. Tile and geocoding services have separate usage rules.
Tests: one-hour maximum vs two-hour stay, charging window boundary, overnight, DST change, unknown restriction, restricted access, location denied, no coverage, map failure/list fallback.

### NoScam (NS-01–09)
1. Text checks run locally with bounded rules; detect urgency, credentials requests, suspicious payment demands and link indicators. Return specific findings and independent-verification guidance, not probabilistic fraud scores without calibration.
2. URL analysis: validate explicit HTTP/HTTPS URL; reject credentials-in-URL and malformed input; do not fetch or resolve submitted targets. Send only required information to a fixed, approved reputation API after clear disclosure/acknowledgement. Flag query/fragment sensitivity and allow user to cancel; any necessary normalization must preserve threat-check accuracy and follow provider protocol. Never silently downgrade to domain-only analysis.
3. Status `warning_signs_detected`, `no_known_warning_signs`, `inconclusive`. A provider failure must not look safe; show local warning findings separately even if external check is inconclusive. Show scope, limitations, source and check time. Link only to official reporting and verification sources; submitted URLs rendered as non-clickable text.
4. Candidate commercial reputation provider: Google Web Risk; standard Safe Browsing is restricted for commercial use absent separate agreement. Confirm provider retention, pricing, permitted caching and warning requirements before activation. No LLM dependency in v1.
Tests: synthetic phishing text, benign text with no indicators, approved provider test indicators, provider timeout, invalid URL, credential-bearing URL, SSRF attempts, raw inputs absent from storage/logging/analytics.

### FreeInstead (FI-01–09)
1. Maintain reviewed catalogue and paid-to-free mapping, search text and categories, filter pricing type (`free`, `free_tier`, `trial`, `freemium`). Clearly distinguish limitations, supported platforms and access conditions.
2. Use official verified URLs and dates; unverified suggestions do not enter the published catalogue. Save locally and calculate potential savings only from explicit user-entered or verified comparable price and time basis (monthly vs annual cannot be mixed).
3. Admin imports reviewed records through protected local/operational CLI; no public write endpoint for catalogue. Suggestions enter reports queue, reviewed by operator.
Tests: search/filter, free vs trial distinction, expired verification, missing comparison price, official link validation, suggestion moderation and local save/delete.

### Shared (SH-01–08)
Home, Explore, Saved, Settings; shared responsive layout, accessible controls, theme and errors. Local state only for favourites, settings and savings. Clear local data action; do not save NoScam submissions. All modules have initial/loading/empty/offline/stale/limited/error states. Fixtures explicitly labelled in development/test only, and disallowed in release builds. Feedback uses report receipt without automatic public publication.

## 7. Security, privacy and cost controls

- Backend secrets in environment or managed secret store, `.env.example` placeholders only. No provider secret in Expo public variables, bundles, commits or logs. CI secret scan and dependency audit; do not grant workflows unnecessary write access. Public repository contains only code and redistributable synthetic fixtures; live vendor datasets stay private unless licence permits release.
- TLS, bounded request bodies, schema validation, parameterised queries, strict CORS for deployed web origins, trusted proxy configuration, least-privilege database roles; restricted administrative access with strong authentication. No public admin interface in v1. CORS is not authentication for the public API.
- NoScam: no auto-open, arbitrary outbound requests, submitted URL previews or remote images from input; outbound allowlist and fixed provider endpoint. Disable raw-body capture at ingress, exception reporting, analytics and APM. Threat provider disclosure before transfer; confirm legal basis and contractual terms.
- No mandatory registration, no continuous location, no third-party tracking by default. Location used for requested search only. Feedback minimises personal data; warn not to include private information. Define retention, access and deletion procedures before release. Proposed operational retention: sanitised logs 14 days; closed reports 90 days, subject to legal/provider review; no raw scam data retention. IP-based abuse counters short-lived and access restricted. No production use of real personal data in tests.
- UK GDPR/PECR applicability, privacy notice, children-related obligations, data processor contracts, app store privacy disclosures and accessibility reviewed before launch. Public source code does not automatically grant reuse rights; select a licence after founder review, check dependencies and trademark/name.
- Rate limit search and submission, cap provider spend, cache permitted data only, use source refresh jobs rather than repeated requests. Monitor aggregate request count, latency, errors, cache hit rate, provider cost and coverage without collecting sensitive inputs. Proposed paid-service budget is unset: default external paid calls disabled until founder approves supplier and limit. No promise of zero production operating cost.

## 8. Environments, delivery and operations

Local: existing `npm run web`, backend bound to loopback; dedicated loopback PostgreSQL 18/PostGIS 3.6 Compose instance or a separately provisioned LowCost database. Native devices need reachable development API address; do not hardcode localhost for devices. Staging: isolated database, provider test accounts if approved, restricted beta access where appropriate. Production: HTTPS web host + FastAPI host + managed PostGIS database; vendor/region/cost selection pending. Build iOS and Android with Expo-compatible tooling after actual device verification; EAS optional subject to account/limits. No automatic store submission or production deployment.

CI for pull requests: reproducible npm install, typecheck, lint, unit tests, web build, backend lint/type/test checks, migrations on disposable PostGIS instance, OpenAPI contract check, secret/dependency scans. Avoid untrusted PR access to credentials. Native smoke builds and device tests required at release milestones. Protected main branch and reviewed feature branches recommended; founder approves merges/pushes. Use immutable builds and reversible releases; test database backup restoration and migration rollbacks (or forward fixes) before production. Health checks and alerts use sanitised aggregate metrics. Document provider outage and correction procedures.

## 9. Testing and release gates

Unit: money arithmetic, matching, parking rule evaluator/timezone, local scam patterns, alternative classification, savings deduplication. Integration: database constraints/migrations, provider adapters with deterministic synthetic fixtures, timeouts and stale records, report moderation. Contract: backend schema vs client types. UI: screen reader, keyboard, large text, responsive layouts, error states. End-to-end: four primary user journeys on web, iOS and Android, plus location denial, offline, external redirects and privacy controls. Security: secret leakage, SSRF, log privacy, malformed inputs, rate limits, dependency review. Performance target from PRD: p95 <3 seconds cached ordinary reads on representative environment; measure and document actual results.

Public release gates: all four core journeys work with real permitted data; coverage clearly labelled; no synthetic production fallback; no unresolved critical security/data integrity issues; provider terms and spend approval; privacy notice, trademark/licence and store checks; native device tests; documented operating support. Proposed beta: 20 UK testers, five task attempts per module minimum, >=80% aggregate scripted completion, review per-module failures. No launch date committed.

## 10. Implementation milestones and Codex controls

| Milestone | Scope | Completion evidence |
|---|---|---|
| M0 | Save and review docs; compatibility inventory, inspect current AGENTS.md and app | Reviewed plan, no code changes |
| M1 | Shared app shell, theme, navigation, accessible components and four placeholder routes; no simulated live functionality | Typecheck, web build, navigation tests; visually review |
| M2 | Backend foundation, versioned contracts, migrations and local integration setup; disabled provider interfaces | Health/readiness tests, OpenAPI schema, migration tests |
| M3 | Four modules in parallel workstreams, deterministic synthetic test data and local rule engine | Feature-level PRD acceptance tests, production fixture guard |
| M4 | Approved real data integrations for all four; verified catalogue and parking pilot | Source/terms evidence, provider contract tests, freshness and coverage checks |
| M5 | End-to-end integration, accessibility/security/device tests, controlled UK beta | Release gate checklist and test reports |
| M6 | Public website and iOS/Android releases; cost and feedback monitoring | Founder approval and store acceptance |

Each task: inspect existing files, propose scoped plan, preserve existing functionality, implement only approved scope, run checks, review diff, report changes/risks; no commit, push, deploy, paid API or service purchase without explicit approval. Use separate branches where practical. Do not expose sensitive data to Codex or repository. Stop on conflicting requirements or unavailable providers and report the dependency; do not fabricate integration results.

### M1 review

The implemented shell has eight routes, shared destination metadata, responsive compact and desktop navigation, and session-only appearance settings. The four tools show availability information. Home and Saved show empty states before savings and favourites are implemented.

- TypeScript, the static web export, and all five Playwright tests in Chrome passed. The suite builds a fresh export and covers direct links, refresh, browser history, visible keyboard focus, and appearance changes. Expo also exported iOS and Android bundles, and their source maps contained neither fingerprint tooling nor `minimatch`.
- The original M1 smoke check verified all eight screens and system dark mode in Expo Go on the iPhone 18 Pro simulator. Android device testing, native touch-navigation automation, and manual screen-reader and large-text checks remain open.
- npm originally reported three moderate entries along the Expo fingerprint dependency chain. A scoped override pins its `minimatch` dependency to `11.0.10`. The full npm audit and Expo package check pass, and the project fingerprint stayed unchanged. Revisit the override when Expo ships a compatible patched dependency range. [Expo upstream issue](https://github.com/expo/expo/issues/52735)

### M2 foundation

- Implemented the FastAPI factory and independently mounted BeforePay, ParkFree, NoScam and FreeInstead routers. The public contract is generated by FastAPI. The Expo client validates the health and coverage shapes at the boundary and shares the resulting status across Settings and the four tools. Device and browser origins are configured separately via public Expo variables.
- Local PostgreSQL 18.6 and PostGIS 3.6.4 run in the pinned AMD64 Compose image because Homebrew PostgreSQL on the development machine lacks the extension. Apple Silicon uses Docker emulation. Alembic revision `20261206_01` creates the domain tables and GiST index on `geography(Point,4326)`. Downgrade removes only LowCost tables and preserves PostGIS. The runtime role can read migration readiness and insert structured reports, with no schema creation grant. Development and test have separate databases.
- Coverage is explicitly unavailable. Valid BeforePay, ParkFree and FreeInstead searches return 503 and NoScam returns 200 inconclusive without any outbound operation. Data-backed detail endpoints and provider integration remain later work. Reports are opt-in via configuration, store only structured corrections, discard details, and record an expiry timestamp. Moderation and expiry enforcement must be in place before public enablement.
- Request guards enforce bounded JSON bodies, including streamed requests, exact CORS origins, and fixed-window per-client and global budgets. Limits are per process. Before adding replicas or a public ingress, configure a shared limiter, trusted-proxy policy, TLS and infrastructure logging that excludes inputs. The local Uvicorn command disables access logs and proxy-header trust. Application logs contain request ID, status and elapsed time.
- Verification includes isolated migrations in both directions, PostGIS distance and indexing, money constraints, report storage, API validation and no outbound URL checks. Native device and release checks remain separate from the local Expo simulator smoke test. See the [setup and commands](../README.md).

## 11. Open decisions / blockers

Provider access, API terms, map SDK/geocoding and tile provider, retailer coverage, parking accuracy, commercial threat intelligence costs, hosting/region, trademark/domain, licence, legal notices, retention approval, store accounts and native release testing remain open. Data supplier approvals and the shared ingress/rate-limit design are still required. No real integration or profitability has been demonstrated.

## 12. References (official documentation reviewed for architecture constraints)

- Expo Router: https://docs.expo.dev/router/introduction/
- Expo platform-specific modules: https://docs.expo.dev/router/advanced/platform-specific-modules/
- PostGIS radius queries: https://postgis.net/docs/ST_DWithin.html
- Google Safe Browsing commercial restrictions: https://developers.google.com/safe-browsing/reference/Appropriate.Usage
- OSM tile usage: https://operations.osmfoundation.org/policies/tiles/
- OSM data licence: https://www.openstreetmap.org/copyright

The PRD and UI/UX specifications are the source of product requirements. All additional implementation decisions in this document are proposals unless explicitly confirmed by the founder.
