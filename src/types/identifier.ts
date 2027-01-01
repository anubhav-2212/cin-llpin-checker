export type IdentifierType = 'CIN' | 'LLPIN' | 'UNKNOWN';
export type ValidationStatus = 'valid' | 'needs_verification' | 'invalid';
export type ListingStatus = 'Listed' | 'Unlisted';

export type IssueField =
  | 'identifier'
  | 'length'
  | 'listingStatus'
  | 'industryCode'
  | 'stateCode'
  | 'incorporationYear'
  | 'companyType'
  | 'registrationNumber'
  | 'llpSeries'
  | 'llpSeparator'
  | 'llpNumber';

export type IssueCode =
  | 'EMPTY_IDENTIFIER'
  | 'UNKNOWN_IDENTIFIER'
  | 'INVALID_LENGTH'
  | 'INTERNAL_WHITESPACE'
  | 'INVALID_LISTING_STATUS'
  | 'INVALID_INDUSTRY_CODE'
  | 'INVALID_STATE_FORMAT'
  | 'UNKNOWN_STATE_CODE'
  | 'DISPUTED_STATE_CODE'
  | 'INVALID_YEAR_FORMAT'
  | 'ZERO_YEAR'
  | 'FUTURE_YEAR'
  | 'EARLY_YEAR'
  | 'INVALID_COMPANY_TYPE_FORMAT'
  | 'UNKNOWN_COMPANY_TYPE'
  | 'INVALID_REGISTRATION_NUMBER'
  | 'INVALID_LLP_SERIES'
  | 'INVALID_LLP_SEPARATOR'
  | 'INVALID_LLP_NUMBER';

export interface ValidationIssue {
  code: IssueCode;
  field: IssueField;
  message: string;
  received?: string;
  expected?: string;
  /** One-based, inclusive positions in the normalized input (when known). */
  positions?: readonly [start: number, end: number];
}

/** Null means the information is not encoded or not reliably known. */
export interface DecodedDetails {
  entity: 'Company' | 'LLP';
  listingStatus: ListingStatus | null;
  industryCode: string | null;
  stateCode: string | null;
  state: string | null;
  incorporationYear: number | null;
  companyTypeCode: string | null;
  companyType: string;
  registrationNumber: string | null;
  llpSeries: string | null;
  llpNumber: string | null;
}

/** The parsing layer does not know about lines, duplicates, or presentation. */
export interface ValidationDetails {
  decoded: DecodedDetails | null;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}

export interface ValidationResult extends ValidationDetails {
  originalInput: string;
  normalizedInput: string;
  lineNumber: number;
  entityType: IdentifierType;
  status: ValidationStatus;
  duplicateOfLine: number | null;
}

export interface ValidationOptions {
  /** Test override. Defaults to the current calendar year in India. */
  currentYear?: number;
}

export interface BatchSummary {
  total: number;
  valid: number;
  needsVerification: number;
  invalid: number;
  blankLines: number;
  duplicates: number;
}

export interface BatchResult {
  results: ValidationResult[];
  summary: BatchSummary;
}
