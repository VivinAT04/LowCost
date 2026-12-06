# LowCost — UI/UX and brand design

Version: 0.4 | M1.2 identity and product design
Basis: LowCost PRD v1.0 draft. UK-first, free, guest-first, iOS/Android/web, four modules in the first release. This revision describes the implemented preview shell and retains the planned release journeys below.

## Brand identity

- **LowCost** is the display name. **Live more. Spend less.** is the in-app tagline. Use plain British English and state that the preview is free to use.
- The original LC monogram pairs a stepped L with an open C. The LowCost wordmark is drawn as vector outlines. Use the lockup when space permits and the monogram alone for small marks and platform icons.
- Use forest `#092B23`, champagne `#D6C49A`, warm ivory `#F7F5EF` and soft sage `#E0EACD`. Champagne is a brand detail on dark surfaces. Use the darker gold token for small gold text on ivory. Dark mode uses its own near-black green canvas, layered green surfaces, ivory text and legible tinted tool accents.
- Editorial headings use Georgia or the platform’s serif fallback. Interface controls and body copy use the system sans serif. Respect system text scaling. Use thin dividers and restrained shadows to define groups, with larger corner radii reserved for the Home introduction.
- `assets/brand/geometry.json` is the vector source for the app and exports. The same folder contains forest and champagne artwork, black and white variants, SVG lockups, the app icon, Android adaptive foreground/background/themed layers, favicon, and light and dark splash artwork. Run `python3 scripts/export-brand-assets.py` with `rsvg-convert` installed to regenerate the assets. Expo Go verifies the in-app identity and launch reveal. Validate system-rendered launcher and splash assets on a standalone build before release.

## Asset provenance

- The M1.2 LC monogram and wordmark were drawn for LowCost from custom vector paths. The launcher, favicon and splash artwork derive from that same geometry. Trademark clearance remains a separate release task.
- `assets/savings-ribbon.jpg` is the retired M1.1 illustration generated with OpenAI ImageGen from a text brief. It is retained as a design asset and has no runtime reference. [OpenAI Terms of Use](https://openai.com/policies/row-terms-of-use/)
- Interface icons come from Lucide React Native. The [upstream notices](LUCIDE-LICENSE.txt) cover Lucide’s ISC license and MIT-licensed Feather-derived icons. Editorial text uses platform fonts. The project ships no font files.

## Navigation and shared layout

- Home uses a short forest masthead with the tagline and a clear free-to-use statement. The four tool links follow immediately in a two-by-two grid at standard phone sizes. Narrow or large-text layouts can switch to one column. Each tool pairs a tint with a descriptive icon and label.
- The savings ledger is separate from the tool links. On wide screens it sits next to them. It shows “None recorded” for confirmed savings and “Unavailable” for potential savings. It displays no monetary total, chart or simulated result.
- Mobile and compact web use a safe-area tab bar with an animated selection line. Desktop web uses a forest sidebar from 960 px. Feature screen Back actions fall back to Explore when a direct link has no in-app history.
- Explore is a compact directory. Feature screens have an identifying hue and a separate availability panel. Saved shows its honest empty state with a route to Explore. Settings groups the session-only System, Light and Dark controls separately from static privacy and data rows. Static rows have no chevrons or disabled actions.
- Native launch uses the branded splash configuration and a brief in-app monogram reveal. Route and card entrances use opacity or a small translation. Touch press scales and animated tab indicators are brief. Reduced motion disables the reveal, presses, entrances, and animated navigation changes. Haptics remain limited to supported native devices.
- Retain meaningful headings, visible keyboard focus, at least 44 logical units for compact actions, and 48 where practical. All information conveyed by colour also has a text or icon equivalent.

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
