import type { ValidationDetails, ValidationIssue } from '../types/identifier';
import { describeValue } from './validationUtils';

const LLPIN_LENGTH = 8;

export function validateLLPIN(llpin: string): ValidationDetails {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const hyphenCount = llpin.split('-').length - 1;

  if (llpin.length !== LLPIN_LENGTH) {
    errors.push({
      code: 'INVALID_LENGTH', field: 'length',
      received: String(llpin.length), expected: '8',
      message: `LLPIN must contain exactly 8 characters (AAA-1234); received ${llpin.length}.`,
    });
  }

  let series: string | null = null;
  let number: string | null = null;

  if (hyphenCount === 1) {
    // Use the separator as the anchor even for a short or long segment.
    const separatorIndex = llpin.indexOf('-');
    series = llpin.slice(0, separatorIndex);
    number = llpin.slice(separatorIndex + 1);
  } else {
    errors.push({
      code: 'INVALID_LLP_SEPARATOR', field: 'llpSeparator',
      ...(hyphenCount === 0 && llpin.length === 8 ? { positions: [4, 4] as const } : {}),
      received: hyphenCount > 1 ? `${hyphenCount} hyphens` : llpin.slice(3, 4),
      expected: 'one ASCII hyphen (-) after 3 letters',
      message: hyphenCount > 1
        ? 'LLPIN must have exactly one hyphen separating its 3 letters and 4 digits.'
        : 'LLPIN requires an ASCII hyphen (-) between the 3 letters and 4 digits, as in AAA-1234.',
    });
    // Missing separator (AAA1234) or wrong separator (AAA_1234).
    // Do not shift or silently repair the supplied identifier.
    if (hyphenCount === 0) {
      const alternateSeparator = llpin.match(/^([^‐‑‒–—_]*)([‐‑‒–—_])([^‐‑‒–—_]*)$/);
      if (alternateSeparator) {
        // A unique wrong separator still identifies both segments reliably.
        series = alternateSeparator[1] ?? null;
        number = alternateSeparator[3] ?? null;
      } else if (/^[A-Z]{3}[0-9]+$/.test(llpin) || llpin.length === 7) {
        // No separator; there is enough information to inspect both segments.
        series = llpin.slice(0, 3);
        number = llpin.slice(3);
      } else if (llpin.length === 8) {
        series = llpin.slice(0, 3);
        number = llpin.slice(4);
      }
    }
  }

  if (series !== null && !/^[A-Z]{3}$/.test(series)) {
    errors.push({
      code: 'INVALID_LLP_SERIES', field: 'llpSeries',
      ...(series ? { positions: [1, series.length] as const } : {}),
      received: series, expected: '3 letters A–Z',
      message: `LLPIN series must contain exactly 3 letters (A–Z); received ${describeValue(series)}.`,
    });
  }

  if (number !== null && !/^[0-9]{4}$/.test(number)) {
    errors.push({
      code: 'INVALID_LLP_NUMBER', field: 'llpNumber',
      // Fixed positions are only reliable when the hyphen is in the expected spot.
      ...(llpin.indexOf('-') === 3 && llpin.length === 8 ? { positions: [5, 8] as const } : {}),
      received: number, expected: '4 digits',
      message: `LLPIN numeric series must contain exactly 4 digits; received ${describeValue(number)}.`,
    });
  }

  return {
    decoded: errors.length ? null : {
      entity: 'LLP',
      listingStatus: null,
      industryCode: null,
      stateCode: null,
      state: null,
      incorporationYear: null,
      companyTypeCode: null,
      companyType: 'Limited Liability Partnership',
      registrationNumber: null,
      llpSeries: series,
      llpNumber: number,
    },
    errors,
    warnings,
  };
}
