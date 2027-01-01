import type {
  BatchResult, BatchSummary, ValidationDetails, ValidationOptions, ValidationResult,
} from '../types/identifier';
import { normalizeIdentifier } from './normalize';
import { detectIdentifier } from './detectIdentifier';
import { validateCIN } from './validateCIN';
import { validateLLPIN } from './validateLLPIN';
import { currentIndiaYear, statusFromIssues } from './validationUtils';

/** Public single-entry API, also used by the batch processor. */
export function validateIdentifier(
  originalInput: string,
  lineNumber = 1,
  options: ValidationOptions = {},
): ValidationResult {
  const normalizedInput = normalizeIdentifier(originalInput);
  const entityType = detectIdentifier(normalizedInput);
  let details: ValidationDetails;

  if (entityType === 'CIN') {
    details = validateCIN(normalizedInput, options.currentYear);
  } else if (entityType === 'LLPIN') {
    details = validateLLPIN(normalizedInput);
  } else {
    details = {
      decoded: null,
      warnings: [],
      errors: [{
        code: normalizedInput ? 'UNKNOWN_IDENTIFIER' : 'EMPTY_IDENTIFIER',
        field: 'identifier',
        message: normalizedInput
          ? `Cannot identify a CIN or LLPIN from this input (${normalizedInput.length} characters). Expected a 21-character CIN or an 8-character LLPIN such as AAA-1234.`
          : 'Enter a CIN or LLPIN.',
      }],
    };
  }

  return {
    originalInput, normalizedInput, entityType, lineNumber,
    duplicateOfLine: null,
    status: statusFromIssues(details.errors, details.warnings),
    ...details,
  };
}

/** Linear-time pass over the lines. Duplicates are preserved and annotated, not errors. */
export function processBatch(input: string, options: ValidationOptions = {}): BatchResult {
  const currentYear = options.currentYear ?? currentIndiaYear();
  const results: ValidationResult[] = [];
  const summary: BatchSummary = {
    total: 0, valid: 0, needsVerification: 0, invalid: 0, blankLines: 0, duplicates: 0,
  };
  const seen = new Map<string, number>();
  const lines = input === '' ? [] : input.split(/\r\n|\n|\r/);

  for (const [index, line] of lines.entries()) {
    if (!line.trim()) {
      summary.blankLines++;
      continue;
    }
    const result = validateIdentifier(line, index + 1, { currentYear });
    const firstLine = seen.get(result.normalizedInput);
    if (firstLine !== undefined) {
      result.duplicateOfLine = firstLine;
      summary.duplicates++;
    } else {
      seen.set(result.normalizedInput, result.lineNumber);
    }
    if (result.status === 'needs_verification') summary.needsVerification++;
    else summary[result.status]++;
    results.push(result);
  }
  summary.total = results.length;
  return { results, summary };
}
