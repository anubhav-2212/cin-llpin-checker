# CIN checker

A client-side validator and decoder for Indian Corporate Identity Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs).

**Phase 2 — working web application.** The React interface, validation engine, reference mappings, and automated tests are implemented. No backend, database, or external API dependency. Public deployment and GitHub submission are still pending.

## Run locally

Requirements: Node.js 22.12+ (tested on Node 24.24.0) and npm.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5173
```

Open **http://localhost:5173/** in your browser. Click Try examples, then Check identifiers.

### Tests and production build

```sh
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The Vitest suite covers engine rules; Playwright exercises the actual UI in Chromium. It starts its own local Vite server if none is already running. Use `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/path/to/chromium npm run test:e2e` if a compatible Chromium binary is already installed and the standard Playwright browser download is unavailable.

Use `npm run test:watch` during development. `npm run preview` serves the built `dist/` locally. For free static hosting, use `npm run build` with output directory `dist`; a project-subpath host such as GitHub Pages may also require the appropriate Vite base path.

## Architecture

```text
src/
  data/                 Supported state/ROC aliases, disputed codes, company types
  types/identifier.ts    Typed result, issue, options and batch contracts
  lib/
    normalize.ts         Trim outer whitespace; uppercase ASCII only
    detectIdentifier.ts  Route likely CINs and LLPINs without strict-match bias
    validateCIN.ts       Check the six fixed-width segments
    validateLLPIN.ts     Check letter series, literal separator, numeric series
    validationUtils.ts   Status precedence, Indian calendar year, safe messages
    processBatch.ts      Single-entry API and batch orchestration
    index.ts             Public engine API
    validation.worker.ts Runs processBatch off the browser's UI thread
    workerProtocol.ts    Typed messages between the UI and worker
  hooks/useBatchCheck.ts Starts, cancels and receives worker jobs
  components/            Input form, summary, filters, cards and pagination
  App.tsx                Connects input, worker and results
  index.css              Responsive, accessible UI styling
tests/                   CIN, LLPIN, and batch unit tests
e2e/                     Playwright browser workflow and performance tests
docs/research.md         Sources, historical cases, decisions and limitations
docs/testing.md          Test runs and fixes
ai-chats/                Reserved for the user's actual, unedited chat exports
```

## How it works

1. Split pasted input on LF, CRLF or CR. Keep original physical line numbers and ignore blank lines.
2. Trim surrounding whitespace and uppercase ASCII letters only. Do not remove internal spaces or automatically insert missing characters.
3. Detect the likely identifier type using length and recognizable features, even if it is malformed.
4. Validate each segment independently. If a CIN is not 21 characters long, report length rather than making unreliable claims about shifted segments.
5. Return a typed result with the original and normalized value, entity-type candidate, errors, warnings, and decoded fields when reliable.
6. Preserve duplicate rows; record the first matching normalized line without treating duplicates as errors.

The API is synchronous business logic with linear batch processing and no network requests. The UI calls it through a Web Worker, not from a React component. Components display the returned fields, statuses and issue messages; they do not maintain copies of format rules, state mappings or classification mappings.

### Large lists and responsive rendering

- All non-blank entries are processed; no arbitrary input count limit silently drops rows.
- The textarea handles very large clipboard pastes using a single replacement operation, preserving text outside the current selection. Ordinary pastes keep their native browser behavior. Bulk replacement may not share native paste undo history.
- An active validation job is terminated when the input is edited, cleared, or replaced. Old results are cleared and stale worker responses cannot overwrite a new check.
- The worker returns data once to the main thread. The whole batch is held in memory, while a filtered page mounts at most **20 result cards** at a time. Previous/Next controls on both ends of the list navigate the entire batch. This is bounded pagination, not indefinitely accumulating “show more.”
- Very long malformed values are shown with a 160-character preview and explicit full character count; the engine still retains the entire original and normalized value.
- Viewports at 390px and 320px, a 10,000-entry paste, a 100,000-character invalid line and selection-preserving bulk paste were tested in actual Chromium. The app uses a single client-side bundle plus a worker, not an external validation service.
- Performance varies across devices: transferring a complete batch back to React can still briefly occupy the main thread. Memory is proportional to total input size. Larger-than-tested batches and physical mobile devices warrant further testing.

## API example

```ts
import { processBatch } from './src/lib';

const { results, summary } = processBatch(
  'L17110MH1973PLC019786\nAAA-1234\nU72900CG2020PTC123456\nU72900ZZ2020PTC123456'
);

// summary:
// { total: 4, valid: 2, needsVerification: 1, invalid: 1,
//   blankLines: 0, duplicates: 0 }
//
// results[0].decoded?.state === 'Maharashtra'
// results[1].decoded?.state === null (LLPIN does not encode state)
// results[2].status === 'needs_verification'
// results[3].errors[0].code === 'UNKNOWN_STATE_CODE'
```

For one identifier, use `validateIdentifier(value)`. For deterministic tests, pass `{ currentYear: 2026 }` as the second argument to `processBatch`, or as the third argument to `validateIdentifier`.

A `ValidationIssue` includes a stable code, affected field, human-readable message, and when safely identifiable, one-based inclusive character positions. The UI shows every returned issue without building its own validation rules. Character positions are available in the typed engine contract for future segment highlighting.

## Outcomes

- **Valid format:** Input passes the implemented checks; this does not prove a registered entity exists.
- **Needs verification:** No hard errors but a disputed state code or unusually early historical year warrants MCA review.
- **Invalid:** Structural failure, impossible/future year, or a code outside the supported reference lists. Hard errors take precedence over warnings.

See [research and sources](docs/research.md) for the complete supported code lists and caveats, including multiple jurisdiction codes per state (MH/PN, TN/TZ, TG/TS and UR/UT). The checker keeps the original CIN state/ROC-associated code and decodes it to the state. Industry codes are checked for five-digit syntax, not against an exhaustive official historical NIC enumeration. The underlying mapping is curated and not claimed to be an exhaustive authoritative MCA codebook.

## Submission notes

Export this and any other AI conversation directly from the original chat into `ai-chats/` (Markdown, unedited). The directory is intentionally empty at this stage. The application works locally and the production build has been smoke-tested. The public live URL, GitHub repository, original AI chat exports, and recorded demo video are not yet submitted.
