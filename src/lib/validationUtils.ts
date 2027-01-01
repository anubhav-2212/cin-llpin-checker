import type { ValidationIssue, ValidationStatus } from '../types/identifier';

/** Bound the message size for very long input lines; keep the raw input separately. */
export function describeValue(value: string): string {
  if (!value) return '(empty)';
  return JSON.stringify(value.length > 40 ? `${value.slice(0, 40)}…` : value);
}

export function statusFromIssues(
  errors: readonly ValidationIssue[],
  warnings: readonly ValidationIssue[],
): ValidationStatus {
  if (errors.length > 0) return 'invalid';
  return warnings.length > 0 ? 'needs_verification' : 'valid';
}

export function currentIndiaYear(): number {
  return Number(new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
  }).format(new Date()));
}
