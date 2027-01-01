import { describe, expect, it } from 'vitest';
import { processBatch, validateIdentifier } from '../src/lib';

const valid = 'L17110MH1973PLC019786';
const llp = 'AAA-1234';
const disputed = 'U72900CG2020PTC123456';
const invalid = 'U72900ZZ2020PTC123456';
const check = (input: string) => processBatch(input, { currentYear: 2026 });

describe('Batch processing', () => {
  it('returns an empty result for empty input', () => {
    expect(check('')).toEqual({
      results: [],
      summary: { total: 0, valid: 0, needsVerification: 0, invalid: 0, blankLines: 0, duplicates: 0 },
    });
  });

  it('ignores whitespace-only input', () => {
    const result = check(' \t\n\n  ');
    expect(result.results).toEqual([]);
    expect(result.summary.blankLines).toBe(3);
  });

  it('reports a blank single entry explicitly through the single-entry API', () => {
    const result = validateIdentifier('  ');
    expect(result.status).toBe('invalid');
    expect(result.errors[0]?.code).toBe('EMPTY_IDENTIFIER');
  });

  it('supports LF, CRLF and CR and preserves physical line numbers', () => {
    const result = check(`${valid}\r\n\r\n${llp}\r${disputed}\n${invalid}`);
    expect(result.results.map(entry => entry.lineNumber)).toEqual([1, 3, 4, 5]);
    expect(result.results.map(entry => entry.status)).toEqual(['valid', 'valid', 'needs_verification', 'invalid']);
    expect(result.summary).toEqual({
      total: 4, valid: 2, needsVerification: 1, invalid: 1, blankLines: 1, duplicates: 0,
    });
  });

  it('preserves input order and duplicate entries, tracking the first physical line', () => {
    const result = check(`\n${valid}\n${llp}\n  ${valid.toLowerCase()}  \n${llp}\n${invalid}\n${invalid}`);
    expect(result.results.map(entry => entry.duplicateOfLine)).toEqual([null, null, 2, 3, null, 6]);
    expect(result.summary).toMatchObject({ total: 6, valid: 4, invalid: 2, duplicates: 3 });
  });

  it('keeps different jurisdiction codes distinct even when they map to the same state', () => {
    const codes = ['MH', 'PN', 'TN', 'TZ', 'TG', 'TS', 'UR', 'UT'];
    const input = codes.map(code => `U72900${code}2026PTC123456`).join('\n');
    const result = check(input);
    expect(result.summary).toMatchObject({
      total: 8, valid: 8, needsVerification: 0, invalid: 0, duplicates: 0,
    });
    expect(result.results.map(entry => entry.decoded?.stateCode)).toEqual(codes);
    expect(result.results.map(entry => entry.decoded?.state)).toEqual([
      'Maharashtra', 'Maharashtra', 'Tamil Nadu', 'Tamil Nadu',
      'Telangana', 'Telangana', 'Uttarakhand', 'Uttarakhand',
    ]);
  });

  it('does not split identifiers on commas, semicolons, or spaces', () => {
    const result = check(`${valid},${llp}\n${llp};${llp}\n${llp} ${llp}`);
    expect(result.summary).toMatchObject({ total: 3, valid: 0, invalid: 3 });
  });

  it('does not stop processing after invalid or unrecognized input', () => {
    const result = check(`?\n${llp}\n\n<iframe>\n${valid}`);
    expect(result.results.map(entry => entry.lineNumber)).toEqual([1, 2, 4, 5]);
    expect(result.summary).toMatchObject({ total: 4, valid: 2, invalid: 2 });
    expect(result.results[0]?.entityType).toBe('UNKNOWN');
  });

  it('does not misclassify unrelated short text as valid', () => {
    expect(validateIdentifier('hello').status).toBe('invalid');
    expect(validateIdentifier('hello').errors[0]?.code).toBe('UNKNOWN_IDENTIFIER');
  });

  it('handles a very long single line without truncating the original input', () => {
    const raw = 'x'.repeat(100_000);
    const result = check(raw);
    expect(result.results[0]?.originalInput).toBe(raw);
    expect(result.summary).toMatchObject({ total: 1, invalid: 1 });
    expect(result.results[0]?.errors[0]?.message.length).toBeLessThan(300);
  });

  it('processes 10,000 mixed entries without dropping any results', () => {
    const inputs = [valid, llp, disputed, invalid];
    const raw = Array.from({ length: 10_000 }, (_, index) => inputs[index % 4]!).join('\n');
    const result = check(raw);
    expect(result.results).toHaveLength(10_000);
    expect(result.summary).toEqual({
      total: 10_000, valid: 5_000, needsVerification: 2_500, invalid: 2_500,
      blankLines: 0, duplicates: 9_996,
    });
    expect(result.results.at(-1)?.lineNumber).toBe(10_000);
  });
});
