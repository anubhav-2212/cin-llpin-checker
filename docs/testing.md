# Phase 1 testing notes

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

These tests verify implemented behavior and regression handling; they do not verify the existence of any company/LLP or independently certify every state/class mapping. UI accessibility, responsive layout, and browser rendering with large data are deferred to phase 2.
