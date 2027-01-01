# CIN & LLPIN Checker

**Live demo:** https://anubhav-2212.github.io/cin-llpin-checker/

A small, client-side web tool for Indian company and LLP identifiers, built for the FileSure internship take-home project. It lets CAs, lawyers and business owners paste identifiers one per line, check their format, and understand the information encoded in each.

**This is a format checker, not an MCA registry lookup.** A valid format does not mean the company or LLP exists, is active, or has supplied accurate information.

## Quick start

Requires Git (for cloning), Node.js **22.12+** and npm. Node 24 is used in the deployment workflow.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite (normally http://localhost:5173/). Select **Try examples**, then **Check identifiers**. Alternatively, paste your own list, one identifier per line. The summary shows the total and three outcome counts; use the filters and pagination to inspect results.

## What the checker decodes

### CIN: 21 characters

Example: `L17110MH1973PLC019786`.

| Characters | Example | Meaning | Check |
|---|---|---|---|
| 1 | L | Listed company (L); U means unlisted | L or U |
| 2–6 | 17110 | Industry/NIC code | Five digits; syntax only |
| 7–8 | MH | Registration jurisdiction (state/ROC-associated code) | Supported or explicitly disputed two-letter code |
| 9–12 | 1973 | Incorporation year | Four digits, nonzero, not in the future (India time); pre-1850 needs review |
| 13–15 | PLC | Public limited company | Supported three-letter classification |
| 16–21 | 019786 | Registration serial | Six digits; preserve leading zeros |

### LLPIN: 8 characters

Example: `AAA-1234`.

| Characters | Example | Meaning |
|---|---|---|
| 1–3 | AAA | Alphabetic series |
| 4 | - | Required hyphen |
| 5–8 | 1234 | Numeric series |

An LLPIN identifies the identifier type as LLP but does not encode state, incorporation year or listing status. The UI explicitly says that these fields are not encoded or are not applicable; it never makes up those details.

### Three outcomes

| Status | Meaning | Example |
|---|---|---|
| Valid format | Passes the implemented checks | `L17110MH1973PLC019786` |
| Needs verification | No hard errors, but an ambiguous reference code or unusually early incorporation year needs manual review | `U72900CG2020PTC123456` |
| Invalid | At least one hard structural or supported-reference failure | `U72900ZZ2020PTC123456` |

The examples illustrate validation, not verified MCA registration. Hard errors take precedence over warnings; all detected issues are returned, including warnings on an invalid identifier.

## How validation works

1. Split the input into physical lines (LF, CRLF or CR), preserving original line numbers. Ignore blank lines and retain duplicates, noting their first matching line.
2. Trim outer whitespace and uppercase ASCII letters. Do not remove internal spaces, add a missing hyphen, or silently repair malformed numbers.
3. Detect the likely identifier type, even if it is malformed. An unrecognizable input receives an explicit error.
4. For a CIN, validate each fixed-width segment independently when the overall length is correct. When the length is wrong, report that instead of pretending shifted characters are reliable. For an LLPIN, check the letter series, separator and numeric series.
5. Return structured decoded fields, errors and warnings. A field is shown only when reliable; missing/unknown details stay unknown. Derive the result status from the issues.
6. Count each outcome and render the results. The interface displays the engine's issue messages instead of duplicating rule checks.

For example, changing MH to ZZ produces a state-code error while preserving decodable fields such as the listing status. Changing the year to a future year as well produces a second independent error. This is more useful than a generic “invalid” message.

## Architecture

React + TypeScript + Vite; pure TypeScript validation engine, no backend or database.

```text
Textarea → useBatchCheck → Web Worker → processBatch
                                            ↓
                                 normalize + detectIdentifier
                                            ↓
                                  validateCIN / validateLLPIN
                                            ↓
                                 data mappings + issue helpers
                                            ↓
                              BatchResult (results + summary)
                                            ↓
                             React summary, filters and cards
```

| Path | Responsibility |
|---|---|
| `src/data/` | State/ROC code mappings, company types and illustrative examples |
| `src/types/identifier.ts` | Typed result, issue, batch and validation-option contracts |
| `src/lib/` | Normalization, detection, validation, status precedence and batch processing |
| `src/lib/validation.worker.ts` | Executes the engine away from the browser's main UI thread |
| `src/lib/workerProtocol.ts` | Typed UI/worker messages |
| `src/hooks/useBatchCheck.ts` | Starts, cancels and receives worker jobs |
| `src/components/` | Form, result cards, summary, filters and pagination; presentation only |
| `src/App.tsx`, `src/index.css` | Page coordination and responsive styling |
| `tests/`, `e2e/` | Vitest engine tests and Playwright browser checks |
| `docs/research.md` | Sources, complete supported maps and historical caveats |
| `docs/testing.md` | Test runs, performance observations and regression fixes |
| `.github/workflows/deploy.yml` | Automated test, build and GitHub Pages deployment |
| `ai-chats/` | Original unedited Markdown AI chat exports (add before submission) |

Example of calling the engine directly without React:

```ts
import { processBatch } from './src/lib';

const { results, summary } = processBatch(
  'L17110MH1973PLC019786\nAAA-1234\nU72900CG2020PTC123456\nU72900ZZ2020PTC123456'
);

// summary = { total: 4, valid: 2, needsVerification: 1, invalid: 1,
//             blankLines: 0, duplicates: 0 }
// results[0].decoded?.state === 'Maharashtra'
// results[1].decoded?.state === null
// results[2].status === 'needs_verification'
// results[3].errors[0].code === 'UNKNOWN_STATE_CODE'
```

Use `validateIdentifier(value)` for a single identifier (the optional second argument is the physical line number; the third is validation options). The result contains the original and normalized input, physical line number, type, status, decoded details, errors and warnings. Issues include stable codes, affected fields, messages and, where reliable, one-based character positions. Tests can inject a fixed current year (e.g. `processBatch(input, { currentYear: 2026 })`).

## Design and engineering decisions

- **Offline-first, no backend.** The input is processed in the browser and is not sent to a server. This keeps the architecture simple and avoids the need for credentials, a database or a paid API. Publishing the static assets does not publish user-entered identifiers.
- **One source of validation truth.** The React components only present engine output. A correction to a state or company type belongs in the reference data or engine, not in every component.
- **Three outcomes rather than forcing a binary answer.** A historical ambiguity is not the same as a hard error. Known disputed alternatives become warnings; unknown unsupported codes are rejected. The exact policy and evidence are in [research.md](docs/research.md).
- **Many-to-one state mapping.** The two-letter segment can be ROC-associated. Maharashtra accepts MH/PN, Tamil Nadu TN/TZ, Telangana TG/TS, and Uttarakhand UR/UT. PN and TZ are supported by published records; TS and UT are accepted compatibility aliases with weaker individual-CIN evidence. The original code is preserved. Historic names and disputed alternatives are documented separately.
- **No invented cross-field rules.** Public limited is not synonymous with listed. Registration jurisdiction or listing can change, so the app does not compare a CIN's incorporation year with the creation date of a modern state or ROC.
- **Bounded rendering.** A worker validates the full batch; only 20 result cards mount at once. Pagination and filters cover the entire result set. Editing the textarea cancels active work and clears old results. Large clipboard pastes replace the selection in one operation; very long malformed values have an explicitly labelled preview, not silent truncation.
- **Professional, responsive design.** Plain-language statuses with green, amber and red used where meaningful; a readable input, output summary, filters, empty state and phone-friendly result cards. Text, not colour alone, communicates status.

## Testing

```sh
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Vitest covers all supported reference codes, malformed segment combinations, historical and future years, LLPIN separators, normalization, blank lines, duplicates and large batches. Playwright runs against the app in Chromium, covering examples, filters, empty checks, pagination, mobile widths (320px and 390px), a 100,000-character malformed line and a 10,000-entry clipboard-paste batch.

The existing suites contain **132 unit tests and 8 browser tests**. Detailed results, original failures and fixes are in [testing.md](docs/testing.md). Performance observations are specific to the test machine, not promises for every device.

Playwright starts its own local Vite server. If the standard browser download fails and a compatible Chromium is available, use `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/path/to/chromium npm run test:e2e`. Use `npm run test:watch` for development.

## Production deployment

```sh
npm run build
npm run preview
```

The build produces static files in `dist/`; the preview command serves them at http://localhost:4173/ by default. Vite uses a relative asset base (`./`) so the same build works at a site's root or at a GitHub Pages project path. There are no server-side routes or environment secrets.

The included GitHub Actions workflow installs locked dependencies, runs the validation tests, checks TypeScript, builds the app and deploys only `dist/` to GitHub Pages. It runs on pushes to `main` or from a manual dispatch. The repository owner must enable Pages with GitHub Actions as its source.

For exact first-time GitHub commands, public-link verification and original chat export instructions, see [submission.md](docs/submission.md). Do not commit `dist/` or `node_modules/`.

## Limitations

- No MCA lookup: existence, active/struck-off status, actual current registered office, name, filings, or serial allocation are not verified.
- The curated list contains 40 supported jurisdiction codes and 12 company classifications. Five jurisdiction alternatives are explicitly disputed. There is no claim that the list is a complete authoritative historical MCA codebook; newly introduced or obscure real codes could need research or be rejected.
- NIC checking is five-digit syntax only; it does not validate historical industry classifications or attach industry labels.
- Pre-1850 is a conservative review threshold, not an MCA legal rule. The latest acceptable year is calculated in India time. FLLPINs and foreign-company identifiers are outside scope.
- Full batch data is held in browser memory. Worker transfer and rendering can still cause brief UI hitches; extremely large lists beyond the tested 10,000 entries may need further optimization. The custom large-paste operation may not integrate with the browser's native undo history.
- The browser tests cover Chromium and simulated phone sizes, not a formal accessibility audit, Safari/Firefox, or physical iOS/Android devices.

## Submission status

Local code and deployment configuration are ready; a public deployment and public repository must be created and verified by the repository owner. The `ai-chats/` directory is intentionally empty except for a Git marker until the original conversation is exported. The candidate must also share the chat links, record the required live-style camera/screen demo, and submit all four items to FileSure.

Research and source citations: [docs/research.md](docs/research.md). Deployment references: [Vite static hosting guide](https://vite.dev/guide/static-deploy.html), [GitHub Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
