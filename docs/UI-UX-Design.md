# LowCost — UI/UX and brand design

Version: 0.1 proposal | 6 December 2026
Basis: LowCost PRD v1.0 draft. UK-first, free, guest-first, iOS/Android/web, four modules in first release. This is a design specification, not approval to implement or a production interface.

## Brand
- Display name: LowCost; proposed lowercase wordmark `lowcost.`
- Tagline: Never pay more than you need to.
- Proposed icon: rounded square containing an L-shaped line and an upward arrow. Original vector artwork, trademark/name checks and store icon variants are pending. No final logo asset is supplied.
- Voice: plain British English, concise, calm, evidence-led. Avoid manipulative urgency, misleading savings and safety guarantees.
- Light theme: primary #104B39, accent #16865B, background #F5F8F6, surface #FFFFFF, text #142A23, muted text #53675D, border #D7E2DA, warning #B45309, danger #B91C1C. Use primary dark green for filled buttons with white text; accent for non-text details or contrast-tested text. Dark theme proposed: background #101B17, surface #192822, text #F1F8F3, muted #B7C9BE, border #365047, accent #78D6A8. Validate contrast for every state, including dark mode.
- Typography: Inter with platform system fallback; title 28–32, section 20–24, body 16, supporting 14, captions 12–14 (respect text scaling). Spacing scale 4/8/12/16/24/32; cards radius 16, controls 12; outline icons with text labels. Minimum interactive target 48 logical units where practical. Do not rely on colour alone.

## Navigation and shared layout
- Mobile tabs: Home, Explore, Saved, Settings. Feature shortcuts visible on Home; Explore lists all four modules. Feature detail screens use back navigation. No required sign-in or mandatory onboarding.
- Desktop web: sidebar with the same destinations and all four feature links; main content maximum width around 1200 px; mobile-width browser uses compact navigation. Responsive design rather than stretching phone layouts. Keyboard navigation and focus indicators mandatory.
- Home: wordmark, short value proposition, four equally prominent feature cards, optional local savings summary (confirmed and potential separately), coverage note. First-time empty savings state: “Start discovering ways to save.” No invented savings.
- Saved: local products, parking and alternatives; edit/remove entries. Never save scam input by default. Settings: theme, location permission guidance, privacy, feedback, about, data sources, affiliate disclosures. Guest data local by default, no cross-device sync in v1.

## Screen inventory and primary journeys
| Screen / route concept | Content and actions | PRD trace |
|---|---|---|
| Home `/` | Four feature cards, savings summary, navigation | SH-01–05 |
| Explore `/explore` | Feature directory and navigation; no universal cross-provider search required | SH-04 |
| BeforePay `/before-pay` | Product keyword search, explanation of supported retailers | BP-01 |
| BeforePay results | Matching product variants/condition, retailer, item price, delivery, comparable total, sort, update time and source | BP-02–05,08 |
| Offer details | Comparison basis, estimated saving, retailer link, affiliate disclosure, save action | BP-06–09, SH-02 |
| ParkFree `/park-free` | Destination/postcode or optional location, arrival time, stay duration | PF-01–02,06 |
| Parking results | Map/list toggle, free/paid filter, known restrictions, coverage and source | PF-03–06,08 |
| Parking details | Address, cost, restrictions, source/date, directions, save, report correction; check signs reminder | PF-05,07–09, SH-02 |
| NoScam `/no-scam` | Message/URL modes, manual input, privacy notice before transfer, check button | NS-01–04,09 |
| NoScam result | Risk indicators and evidence, limitations, verification actions, official reporting links; no safe verdict | NS-05–08 |
| FreeInstead `/free-instead` | Search paid product/service, category filters | FI-01,03 |
| Alternatives results | Free/free tier/trial/freemium classification, platform and limitations | FI-02,04–05,07 |
| Alternative details | Official link, source/date, comparison price, estimated saving, save, suggest correction | FI-05–09, SH-02 |
| Saved `/saved` | Local favourites, confirmed and potential savings clearly separated; explicit confirmation and deduplication | SH-02–03 |
| Settings `/settings` | Theme, privacy, permissions, coverage/data information, feedback | SH-05–07 |
| Report / suggestion | Moderated submission; minimal data and confirmation; never publish automatically | PF-09, FI-08, SH-07 |

Routes above are conceptual, not a mandatory Expo Router file structure. Results/detail routes and shared components will be finalised in the SDD.

## Interaction details
### BeforePay
Search → results → select matching offer → compare total → visit retailer. Unknown delivery must be marked and excluded from exact total ranking where necessary. Do not claim a saving without an explicit comparison price; affiliate links clearly labelled. Show stale prices and no-results honestly.
### ParkFree
Enter location or request permission after tapping current location → arrival/duration → map/list → detail → external directions. Mark unknown restrictions, no unsupported live vacancy claims, label limited geographic coverage. Manual location fallback always available. Remind users to check signs. Accessible list is equivalent to map.
### NoScam
Choose message or URL → show privacy notice, avoid sensitive information → check → explain indicators and limitations → independent verification/reporting. Do not automatically open submitted links. Do not persist raw inputs by default or send without disclosure; never render user-supplied URLs as clickable result links. Result labels: “Warning signs detected”, “No known warning signs found”, “Check inconclusive”. None means guaranteed safe.
### FreeInstead
Search paid service/product → filter → compare free options → view limitations and official link → optionally save/suggest. Trials are not permanently free. Estimated saving uses verified or user-entered comparison cost; clearly label assumptions.

## Component inventory
App shell, navigation, feature tile, page header, search input, filter chips, result card, map/list toggle, status notice, source/timestamp row, price breakdown, savings label, external link disclosure, permission explanation, empty state, loading skeleton, error/retry, report form, theme switch. Components must be shared and tested across platforms.

## Required states
All modules: initial, loading, results, no results, offline, error, stale/unknown data, limited coverage where applicable. Never replace a failed provider with fictional data. Fixtures only in clearly labelled development/test mode. Location denied → manual search. Threat provider unavailable → inconclusive (not safe). Report submitted → received, not published. Preserve accessibility focus and provide meaningful error text.

## Acceptance and design review
- Home reaches each feature in one action; no account required.
- Users can complete the four core journeys in PRD, including error paths, without confusion.
- Usable with keyboard, screen reader and larger text; colour is not the only risk or price indicator. Test WCAG 2.2 AA targets on web and native accessibility on devices.
- Responsive compact phone and desktop layouts; check landscape and long text, safe areas and keyboard interactions.
- No fake live prices, vacancies, risk verdicts or savings in production. Data source and timestamp appear where needed.
- Privacy and affiliate disclosures visible before relevant actions.
- Verify all four modules against the PRD before UI sign-off. Native testing is still pending.

## Open decisions / next stage
Brand, icon, palette and navigation are proposals awaiting review. Name/trademark, domain and final logo artwork remain unverified. Data availability, provider permissions and costs remain open. Final UI details depend on SDD and data contracts. No implementation, Git commit, push, deployment or purchase is authorised by this document. Review the design before preparing SDD and Codex implementation prompts.
