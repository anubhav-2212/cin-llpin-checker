import type { IdentifierType } from '../types/identifier';

/**
 * Best-effort routing, not validation. Never require a valid prefix to
 * recognize an otherwise CIN-shaped input. Exact length helps catch typos.
 */
export function detectIdentifier(value: string): IdentifierType {
  if (!value) return 'UNKNOWN';
  // An explicit three-letter LLP series plus a separator is stronger
  // evidence than length alone, even when the numeric part is very long.
  if (/^[A-Z]{3}[ \t]*[-‐‑‒–—_]/.test(value)) return 'LLPIN';
  if (value.length === 21) return 'CIN';

  // A malformed long CIN may have a missing/extra character anywhere.
  if (
    value.length > 8 &&
    (/^[A-Z0-9][0-9]{4,}/.test(value) ||
      /[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{0,8}$/.test(value) ||
      (value.length >= 15 && /^[LU]/.test(value) && /[0-9]/.test(value)))
  ) {
    return 'CIN';
  }

  if (
    value.length === 8 ||
    /^[A-Z0-9]{1,5}[-‐‑‒–—_]/.test(value) ||
    /^[A-Z]{3}[0-9]{1,6}$/.test(value)
  ) {
    return 'LLPIN';
  }

  return 'UNKNOWN';
}
