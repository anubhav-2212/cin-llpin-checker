import { COMPANY_TYPES } from '../data/companyTypes';
import { DISPUTED_STATE_CODES, STATE_CODES } from '../data/stateCodes';
import type { ValidationDetails, ValidationIssue } from '../types/identifier';
import { currentIndiaYear, describeValue } from './validationUtils';

const CIN_LENGTH = 21;
const EARLIEST_GENERAL_COMPANY_LAW_YEAR = 1850;

/** The caller provides normalized input; each fixed-width segment is checked independently. */
export function validateCIN(
  cin: string,
  currentYear = currentIndiaYear(),
): ValidationDetails {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];

  // Do not guess segment offsets after a missing or inserted character.
  if (cin.length !== CIN_LENGTH) {
    errors.push({
      code: 'INVALID_LENGTH', field: 'length',
      received: String(cin.length), expected: '21',
      message: `CIN must contain exactly 21 characters; received ${cin.length}. Check for missing or extra characters before decoding.`,
    });
    if (/\s/.test(cin)) {
      errors.push({
        code: 'INTERNAL_WHITESPACE', field: 'identifier',
        message: 'CIN cannot contain internal spaces or tabs.',
      });
    }
    return { decoded: null, errors, warnings };
  }

  const listing = cin.slice(0, 1);
  const industry = cin.slice(1, 6);
  const stateCode = cin.slice(6, 8);
  const yearText = cin.slice(8, 12);
  const companyCode = cin.slice(12, 15);
  const registrationNumber = cin.slice(15, 21);

  if (!/^[LU]$/.test(listing)) {
    errors.push({
      code: 'INVALID_LISTING_STATUS', field: 'listingStatus', positions: [1, 1],
      received: listing, expected: 'L or U',
      message: `Listing status (character 1) must be L or U; received ${describeValue(listing)}.`,
    });
  }

  if (!/^[0-9]{5}$/.test(industry)) {
    errors.push({
      code: 'INVALID_INDUSTRY_CODE', field: 'industryCode', positions: [2, 6],
      received: industry, expected: '5 digits',
      message: `Industry code (characters 2–6) must contain 5 digits; received ${describeValue(industry)}.`,
    });
  }

  let state: string | null = null;
  if (!/^[A-Z]{2}$/.test(stateCode)) {
    errors.push({
      code: 'INVALID_STATE_FORMAT', field: 'stateCode', positions: [7, 8],
      received: stateCode, expected: '2 letters A–Z',
      message: `State code (characters 7–8) must contain 2 letters; received ${describeValue(stateCode)}.`,
    });
  } else if (Object.hasOwn(STATE_CODES, stateCode)) {
    state = STATE_CODES[stateCode]!;
  } else if (Object.hasOwn(DISPUTED_STATE_CODES, stateCode)) {
    const disputed = DISPUTED_STATE_CODES[stateCode]!;
    warnings.push({
      code: 'DISPUTED_STATE_CODE', field: 'stateCode', positions: [7, 8],
      received: stateCode,
      message: `State code ${stateCode} may refer to ${disputed.candidate}. ${disputed.note} Verify this CIN with MCA master data.`,
    });
  } else {
    errors.push({
      code: 'UNKNOWN_STATE_CODE', field: 'stateCode', positions: [7, 8],
      received: stateCode, expected: 'a supported or documented disputed CIN state code',
      message: `State code ${stateCode} is not in the supported CIN jurisdiction list. Check the code; for historical records, consult MCA.`,
    });
  }

  const year = Number(yearText);
  if (!/^[0-9]{4}$/.test(yearText)) {
    errors.push({
      code: 'INVALID_YEAR_FORMAT', field: 'incorporationYear', positions: [9, 12],
      received: yearText, expected: '4 digits (YYYY)',
      message: `Incorporation year (characters 9–12) must contain 4 digits; received ${describeValue(yearText)}.`,
    });
  } else if (year === 0) {
    errors.push({
      code: 'ZERO_YEAR', field: 'incorporationYear', positions: [9, 12],
      received: yearText, message: 'Incorporation year cannot be 0000.',
    });
  } else if (year > currentYear) {
    errors.push({
      code: 'FUTURE_YEAR', field: 'incorporationYear', positions: [9, 12],
      received: yearText, expected: `no later than ${currentYear}`,
      message: `Incorporation year ${yearText} is in the future (current year: ${currentYear}).`,
    });
  } else if (year < EARLIEST_GENERAL_COMPANY_LAW_YEAR) {
    warnings.push({
      code: 'EARLY_YEAR', field: 'incorporationYear', positions: [9, 12],
      received: yearText,
      message: `Incorporation year ${yearText} predates the 1850 general company registration legislation in India. Verify the historical record with MCA.`,
    });
  }

  if (!/^[A-Z]{3}$/.test(companyCode)) {
    errors.push({
      code: 'INVALID_COMPANY_TYPE_FORMAT', field: 'companyType', positions: [13, 15],
      received: companyCode, expected: '3 letters A–Z',
      message: `Company type (characters 13–15) must contain 3 letters; received ${describeValue(companyCode)}.`,
    });
  } else if (!Object.hasOwn(COMPANY_TYPES, companyCode)) {
    errors.push({
      code: 'UNKNOWN_COMPANY_TYPE', field: 'companyType', positions: [13, 15],
      received: companyCode, expected: 'a supported company type code',
      message: `Company type ${companyCode} is not in the supported CIN classification list. Check the code or consult MCA for a historical record.`,
    });
  }

  if (!/^[0-9]{6}$/.test(registrationNumber)) {
    errors.push({
      code: 'INVALID_REGISTRATION_NUMBER', field: 'registrationNumber', positions: [16, 21],
      received: registrationNumber, expected: '6 digits',
      message: `Registration number (characters 16–21) must contain 6 digits; received ${describeValue(registrationNumber)}.`,
    });
  }

  // Invalid input must not be presented as confidently decoded.
  const decoded = errors.length ? null : {
    entity: 'Company' as const,
    listingStatus: listing === 'L' ? 'Listed' as const : 'Unlisted' as const,
    industryCode: industry,
    stateCode,
    state,
    incorporationYear: year,
    companyTypeCode: companyCode,
    companyType: COMPANY_TYPES[companyCode]!,
    registrationNumber,
    llpSeries: null,
    llpNumber: null,
  };

  return { decoded, errors, warnings };
}
