# LowCost — Product strategy and requirements

Version: 1.0 draft | 6 December 2026

## 1. Confirmed product direction

- Product: LowCost; UK-first consumer platform; free core application.
- Platforms: iOS, Android and web from a shared React Native / Expo / TypeScript codebase.
- Scope: BeforePay, ParkFree, NoScam and FreeInstead are all required in the first public release. Build the four modules in parallel workstreams with a shared foundation; no single-feature public launch is assumed.
- Repository: public, https://github.com/VivinAT04/LowCost. Do not publish secrets or personal data.
- Proposed backend: FastAPI and PostgreSQL. Final design and hosting are subject to the SDD.
- Vision: a trusted place to consult before spending. Mission: make money-saving information accessible. Proposed tagline: Never pay more than you need to.
- Audience: UK shoppers, students, households, drivers and people concerned about fraud.

## 2. Functional requirements — first public release

All listed requirements are proposed release requirements, subject to design and data feasibility review. No feature may silently use simulated data in production.

### BeforePay

| ID | Requirement |
|---|---|
| BP-01 | Search by product name or keywords. |
| BP-02 | Display matching products from supported retailers. |
| BP-03 | Compare total prices including delivery where known; identify incomplete totals. |
| BP-04 | Sort comparable offers by total price. |
| BP-05 | Display retailer, variant, condition and product information where available. |
| BP-06 | Calculate potential savings against an explicit comparison price. |
| BP-07 | Redirect to the retailer; no in-app checkout. |
| BP-08 | Show data source and last updated time; indicate stale data. |
| BP-09 | Clearly identify affiliate links and commercial content. |

Acceptance: search returns matching offers or an honest no-results state; known delivery is included in totals; mismatched variants are not treated as identical; savings are labelled potential; no invented prices. Barcode scanning, historical pricing and alerts are later candidates.

### ParkFree

| ID | Requirement |
|---|---|
| PF-01 | Search by location, postcode or destination. |
| PF-02 | Optional current location with permission; manual entry fallback. |
| PF-03 | Show map and accessible list of known parking locations. |
| PF-04 | Filter free and paid parking. |
| PF-05 | Display maximum stay, operating hours and restrictions where known. |
| PF-06 | Filter by intended arrival and stay duration when restrictions are known. |
| PF-07 | Open external navigation directions. |
| PF-08 | Show source and last verified date. |
| PF-09 | Allow reporting inaccurate information. |

Acceptance: a two-hour stay excludes a known one-hour limit from eligible results; unknown restrictions are flagged; no live occupancy claim without a reliable feed; users are reminded to check signs. Start with verified UK locations in pilot coverage areas (Aberdeen proposed), with coverage explicitly labelled.

### NoScam

| ID | Requirement |
|---|---|
| NS-01 | Accept suspicious message text. |
| NS-02 | Accept website URLs for analysis without automatically opening them. |
| NS-03 | Detect common warning patterns. |
| NS-04 | Check commercially permitted threat intelligence where available. |
| NS-05 | Explain evidence for detected warning signs. |
| NS-06 | Recommend independent verification and safety actions. |
| NS-07 | Link to official UK reporting routes. |
| NS-08 | Distinguish detected risk, no known indicators and inconclusive checks. |
| NS-09 | Do not retain raw messages or URLs by default; disclose any external transfer. |

Acceptance: known malicious test URLs and synthetic scam messages return appropriate warnings; no indicator found is not a safety guarantee; provider errors are inconclusive; sensitive content is excluded from logs. Never fetch arbitrary user-submitted URLs from the server without a separate security design. Commercial threat intelligence is a release dependency for the URL reputation capability.

### FreeInstead

| ID | Requirement |
|---|---|
| FI-01 | Search for a paid product or service. |
| FI-02 | Display relevant curated free alternatives. |
| FI-03 | Filter by category. |
| FI-04 | Distinguish genuinely free, free-tier, trial and freemium offerings. |
| FI-05 | Explain important limitations. |
| FI-06 | Link to official sources. |
| FI-07 | Show supported platforms where relevant. |
| FI-08 | Accept suggestions for moderation. |
| FI-09 | Calculate potential savings using a verified or user-entered comparison cost. |

Acceptance: results show source, verification date and relevant limitations; free trials are not presented as permanently free; user suggestions are not published automatically.

### Shared

| ID | Requirement |
|---|---|
| SH-01 | Guest access without mandatory registration. |
| SH-02 | Local favourites for products, parking and alternatives. |
| SH-03 | Separate estimated savings from user-confirmed savings; avoid duplicate counting. |
| SH-04 | Consistent feature navigation and search. |
| SH-05 | Light and dark themes. |
| SH-06 | Privacy controls and permission explanations. |
| SH-07 | Feedback and data correction submission. |
| SH-08 | Accessible responsive layouts. |

## 3. Non-functional requirements

- Security: HTTPS, server-side secrets, input validation, rate limiting, dependency scanning, no raw sensitive content in logs; safe URL reputation integration; least privilege.
- Privacy: data minimisation, optional location, clear privacy notice, documented lawful bases and retention; review UK GDPR/PECR and any children-related obligations before launch.
- Reliability: show loading, empty, offline, stale and provider-error states; distinguish unknown information; avoid false claims.
- Accessibility: target WCAG 2.2 AA for web, appropriate native accessibility testing; support screen readers, text scaling and keyboard navigation.
- Performance: proposed target p95 under 3 seconds for cached ordinary API reads on a representative test environment; explicitly handle slower external providers. Validate during SDD and testing.
- Data integrity: source, timestamp, provenance, coverage and licence metadata; refresh schedules by provider; moderated corrections.
- Maintainability: typed boundaries, shared UI, separate feature modules, adapter interfaces, tests and CI; no secrets in public Git history.
- Compatibility: test actual iOS, Android and browser environments before release; do not infer native readiness from web success.

## 4. Business model

Free consumer access is confirmed. Proposed indirect revenue: disclosed affiliate links for eligible retailer purchases; parking referrals where agreements exist; later business partnerships. No mandatory subscriptions or sale of personal data proposed. No paid placement may masquerade as an organic result; safety advice is not influenced by commissions. Revenue and costs are unvalidated. Use budget caps and review per-request cost before buying services.

## 5. Data acquisition and release dependencies

- BeforePay: authorised retailer/affiliate feeds, exact product matching, delivery data and permitted price refresh. Provider approval pending.
- ParkFree: council/open data and licensed map provider; OSM data attribution and ODbL obligations must be reviewed, including separate map tile usage terms. Coverage/accuracy audit pending.
- NoScam: local rules plus commercial reputation provider (Google Web Risk is a candidate); standard Google Safe Browsing is not a commercial default. Provider price, terms, privacy and safe handling require verification.
- FreeInstead: maintained catalogue with official links, clear pricing category, source and last verification; define moderation and review cadence.
- Check name/trademark, domain, software licence, store policies and legal requirements before publication.

## 6. Success metrics and release gates

Proposed beta targets (not forecasts): 20 UK testers, at least 5 completed task attempts per module, >=80% successful task completion across scripted journeys, and zero unresolved critical security or data-integrity defects. Track aggregate feature use, data coverage and accuracy, user-confirmed savings, and operating cost; do not measure safety via unsupported claims about fraud prevented.

Public release requires: all four core journeys functional with real verified data or clearly labelled limited coverage; verified licences and provider terms; privacy notice and security review; passed typecheck, tests, web build and device tests on both mobile platforms; manual accessibility and error-path checks; no secrets or personal data in public source; store review and publication prerequisites met.

## 7. Delivery sequence

1. Validate product scope, brand/name and demand; design UX.
2. SDD, data feasibility prototypes and provider/cost evaluation before committing to integrations.
3. Shared navigation, design system, typed data contracts and test infrastructure.
4. Four feature workstreams using isolated test fixtures and adapters; implement real integrations as access is confirmed.
5. Integrate all four; test data quality, privacy, security and device behaviour.
6. UK beta with transparent pilot coverage; fix defects and validate costs.
7. Public web, iOS and Android release after gates pass; measure usage and improve.

Out of scope for v1: in-app checkout, mandatory sign-in, bank account integration, continuous location tracking, automatic message inbox access, live parking occupancy without a licensed feed, global coverage, paid subscriptions, advanced price history/alerts and user-generated listings without moderation.

## 8. References

- ICO data protection by design: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/guide-to-accountability-and-governance/data-protection-by-design-and-by-default/
- ASA affiliate marketing: https://www.asa.org.uk/advice-online/affiliate-marketing.html
- UK reporting: https://www.gov.uk/report-suspicious-emails-websites-phishing
- Google Safe Browsing appropriate usage: https://developers.google.com/safe-browsing/reference/Appropriate.Usage
- OpenStreetMap licence and attribution: https://www.openstreetmap.org/copyright

## 9. Open decisions

Brand identity, data suppliers, exact coverage, backend deployment, budget, monetisation agreements, licence, retention schedule, and final architecture are not approved. No market demand or profitability has been demonstrated. This is a proposed requirements baseline; review and approve before implementation. Do not commit, push, deploy, purchase or integrate external services without explicit approval.
