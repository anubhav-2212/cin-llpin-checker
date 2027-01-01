# Testing notes

## Commands and results

Executed in the project directory using Node 24.24.0, npm 11.21.3 and Vitest 4.1.12.

```sh
npm run typecheck
npm test
npm test -- --reporter=verbose
```

Initial run: TypeScript passed; 121 tests passed and 5 failed (all LLPIN edge cases).

| Failing input | Problem in the first implementation | Fix |
|---|---|---|
| AAA123 | Missing numeric-series length error | Inspect alphabetic/numeric segments when an absent hyphen is identifiable. |
| AAA—12345 | Detected the wrong separator but missed the oversized numeric series | Use a unique wrong separator to identify both segments without modifying the supplied value. |
| AAA-12#45 | Routed to UNKNOWN rather than LLPIN | Use a recognizable LLP prefix as a detection clue even when the rest contains invalid characters. |
| AAA -1234 | Routed to UNKNOWN | Detect the likely LLPIN with an internal space, then report the bad series. |
| AAA-12345678901234567 | The 21-character length caused it to be misclassified as a CIN | Give a strong three-letter-plus-separator clue precedence over length alone. |

After the fix, the same tests (unchanged assertions) and the entire suite passed:

| Suite | Passed |
|---|---:|
| CIN | 93 |
| LLPIN | 23 |
| Batch | 10 |
| **Total** | **126 / 126** |

TypeScript type checking also passed. The final verbose run reported all 3 test files passing in 437 ms on this environment, including approximately 39 ms for 10,000 mixed inputs and 22 ms for a 100,000-character invalid single line. Timing is illustrative and machine-dependent, not a guaranteed browser performance benchmark.

## ROC alias correction (second review)

The project owner found that some CIN jurisdiction codes are associated with different ROC offices in the same state and requested a compatibility policy for four alternate codes.

Before changing the mapping, the four new targeted regression tests failed:
- PN: rejected as UNKNOWN_STATE_CODE.
- TZ: flagged as disputed and incorrectly described as a possible Telangana code.
- TS and UT: flagged as disputed rather than supported aliases.

After the data-only fix and updates to the reference-list assertions, all four tests passed without changing their assertions. A separate test verifies that eight CINs (the four original/alias pairs) all decode to their respective states and retain their original codes, with zero false duplicates. PN and TZ use documented CINs; TS and UT use explicitly synthetic fixtures as described in [research.md](research.md).

```
Test Files  3 passed (3)
     Tests  132 passed (132)
  Duration  468ms
```

| Suite | Passed |
|---|---:|
| CIN | 98 |
| LLPIN | 23 |
| Batch | 11 |
| **Total** | **132 / 132** |

TypeScript type checking passed again. The checker now supports 40 jurisdiction codes, flags five disputed codes, and retains all 12 company classifications.

## Coverage

- Company decoding, all 40 supported state/ROC codes, all 5 disputed alternatives, and all 12 company classifications.
- Historic jurisdiction and incorporation dates, an early-year warning, future years, current-year calculation in India, and zero year.
- Every CIN segment, multiple simultaneous failures, invalid/extra/missing characters and unsupported classifications.
- LLPINs with absent/wrong/extra separators, non-ASCII digits, wrong segment lengths and malformed series.
- Empty or whitespace input, lowercase ASCII conversion, CR/LF/CRLF, physical line numbers, duplicates, preserved input order, no silent repair, and processing after an invalid entry.
- Status precedence and warning-only outcomes.
- Long single lines and 10,000 mixed batch entries.

These tests verify implemented behavior and regression handling; they do not verify the existence of any company/LLP or independently certify every state/class mapping. UI and browser testing were not yet included in the phase 1 runs; see phase 2 results below.

## Phase 2 — real browser verification (1 January 2027)

Commands tested:

```sh
npm run typecheck
npm test
npm run build
npm run test:e2e
```

The environment's standard Playwright browser download was blocked, so Chromium 158 was obtained as a temporary bundled executable and the E2E suite was run with `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/tmp/chromium`. This extra binary is not an application dependency or included in the repository.

### Test results

| Check | Result |
|---|---|
| TypeScript type checking | Passed |
| Existing Vitest engine tests | 132/132 passed (3 test files; 464 ms) |
| Playwright browser tests | 8/8 passed (9.4 s) |
| Vite production build | Passed |
| Production preview smoke check | Example batch rendered 5 cards; no page errors or 390px overflow |

The engine sources and its 132 tests were not modified during the UI phase.

### Regression discovered in the browser

The first Playwright run passed the standard workflows, but 2 of 7 browser tests timed out before checking the data: Playwright's native multiline textarea insertion was very slow for 10,000 lines in this environment. This was an input insertion bottleneck, not a validation rule failure. A production bulk-paste handler now replaces the selected textarea range in one operation for large clipboard pastes (10,000 or more characters). The test was changed to exercise **actual browser clipboard paste**, matching the user's intended workflow, and a selection-replacement test was added. Ordinary small pastes still follow native browser behavior.

All 8 browser tests then passed, including:

- Empty and whitespace-only input, help message, example loading, and clear.
- All three result statuses, decoded fields for CIN and LLP, and every error/warning.
- Filtering, no matching results, duplicate/blank-line notes, stale-result clearing.
- **10,000 unique mixed identifiers** with counts of 5,000 valid, 2,500 needing verification and 2,500 invalid.
- 20 rendered cards per page, navigation to page 2 and filter reset to page 1, partial last page.
- Phone-width layouts at 390px and 320px, including a 100,000-character malformed line with no page overflow.
- Bulk clipboard paste replacing only the selected portion of the textarea.
- New input cancels or clears old validation work.

### Observed 10,000-entry browser performance

Final browser run, Chromium headless in this environment. Times include Playwright interaction and assertion waits; not a microbenchmark.

| Interaction | Observed |
|---|---:|
| Browser clipboard transfer + paste | 364 ms |
| Check to rendered result/summary | 495 ms |
| Next page | 121 ms |
| Invalid filter | 156 ms |
| Maximum observed animation-frame gap during check/page/filter | 100 ms |
| Maximum cards mounted at once | 20 |

The page remained navigable and rendered only the current page, not 10,000 cards. A 100 ms animation-frame gap is a brief hitch, not evidence of instantaneous rendering. The Web Worker isolates validation CPU work, but sending the full results back still incurs serialization/deserialization and rendering cost. These observations are machine-specific; the tests use a timeout to catch a hung page rather than a brittle performance threshold.

### UI scope and open checks

Inspected screenshots of the desktop initial and result views and the mobile results view. Layout and issue display are intentionally restrained, with green / amber / red used for statuses. The mobile filters use a two-column grid and all controls remain reachable. A direct production preview check also verified the worker asset functions outside the dev server.

This is not a formal accessibility certification. Physical iOS/Android devices, Firefox/Safari, very large batches beyond 10,000, native undo for custom bulk paste, and deployment-specific routing are not yet verified. No registry lookup, public deployment, GitHub publishing or submission artifacts were added in phase 2.

## Phase 3 — GitHub Pages build verification (1 January 2027)

Changed only deployment configuration and documentation; the UI, engine and 140 existing tests are unchanged.

- `npm test`: **132/132 passed**, three test files (424 ms).
- `npm run build`: TypeScript and Vite production build both passed.
- `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/tmp/chromium npm run test:e2e`: **8/8 passed** (10.9 s). The temporary Chromium executable is not included in the project.
- Repeated 10,000-entry browser observation: paste 251 ms; check 489 ms; next page 135 ms; filter 166 ms; 20 cards mounted; longest observed animation-frame gap 150 ms. This run had a brief hitch and is not a performance guarantee.

### Static hosting smoke test

Set Vite's base to `./`, then served the exact same built `dist/` files at both `/` and `/cin-checker/` on a local plain HTTP static server (not Vite's dev server). Used Chromium at 390px to test each URL:

| Check | Root | Project subpath |
|---|---|---|
| HTML, JS and CSS requests | Passed | Passed |
| Worker request (HTTP 200) | Passed | Passed |
| Favicon request (HTTP 200) | Passed | Passed |
| Example check (5 total, 3 valid, 1 warning, 1 invalid) | Passed | Passed |
| Invalid filter | Passed | Passed |
| No JS errors, failed requests or mobile overflow | Passed | Passed |

This verifies that the production build can be hosted at a repository subpath, but is not a live GitHub deployment. The workflow is included; its remote execution and public URL must be verified after the owner creates the repo and enables Pages. GitHub Actions runs unit tests and the build; browser tests were run locally.
