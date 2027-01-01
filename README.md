# CIN checker

A client-side validator and decoder for Indian Corporate Identity Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs).

**Phase 1 — engine only.** The validation logic, reference mappings, research, and tests are implemented. The React interface and deployment are intentionally pending review; there is no backend, database, or external API dependency.

## Run the checks

Requirements: Node.js 22.12+ (tested on Node 24.24.0) and npm.

```sh
npm ci
npm run typecheck
npm test
```

Use `npm run test:watch` during development. The `dev`, `build` and `preview` Vite scripts are reserved for the UI phase, when the web entry point will be added.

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
    index.ts             Public API for the future UI
  components/            Reserved for React UI
tests/                   CIN, LLPIN, and batch unit tests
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

The API is synchronous, pure business logic with linear batch processing and no network requests. The future UI should render unknown values explicitly, paginate or otherwise limit rendered rows in large batches, and consider background processing only if real-browser measurements call for it.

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

A `ValidationIssue` includes a stable code, affected field, human-readable message, and when safely identifiable, one-based inclusive character positions. The future UI can highlight the relevant span and show every error without building its own validation rules.

## Outcomes

- **Valid format:** Input passes the implemented checks; this does not prove a registered entity exists.
- **Needs verification:** No hard errors but a disputed state code or unusually early historical year warrants MCA review.
- **Invalid:** Structural failure, impossible/future year, or a code outside the supported reference lists. Hard errors take precedence over warnings.

See [research and sources](docs/research.md) for the complete supported code lists and caveats, including multiple jurisdiction codes per state (MH/PN, TN/TZ, TG/TS and UR/UT). The checker keeps the original CIN state/ROC-associated code and decodes it to the state. Industry codes are checked for five-digit syntax, not against an exhaustive official historical NIC enumeration. The underlying mapping is curated and not claimed to be an exhaustive authoritative MCA codebook.

## Submission notes

Export this and any other AI conversation directly from the original chat into `ai-chats/` (Markdown, unedited). The directory is intentionally empty at this stage. The application is not online yet, and no GitHub repository has been published.
