import { describe, expect, it, vi } from 'vitest';
import { STATE_CODES, DISPUTED_STATE_CODES } from '../src/data/stateCodes';
import { COMPANY_TYPES } from '../src/data/companyTypes';
import { validateIdentifier } from '../src/lib';
import { normalizeIdentifier } from '../src/lib/normalize';

const sample = 'L17110MH1973PLC019786';
const check = (cin: string) => validateIdentifier(cin, 1, { currentYear: 2026 });
const withState = (code: string) => `U72900${code}1995PTC123456`;
const withType = (code: string) => `U72900KA2020${code}123456`;
const withYear = (year: string) => `U72900MH${year}PTC123456`;

describe('CIN decoding', () => {
  it('decodes the assignment example including leading zeros', () => {
    const result = check(sample);
    expect(result).toMatchObject({ status: 'valid', entityType: 'CIN', errors: [], warnings: [] });
    expect(result.decoded).toEqual({
      entity: 'Company',
      listingStatus: 'Listed',
      industryCode: '17110',
      stateCode: 'MH',
      state: 'Maharashtra',
      incorporationYear: 1973,
      companyTypeCode: 'PLC',
      companyType: 'Public limited company',
      registrationNumber: '019786',
      llpSeries: null,
      llpNumber: null,
    });
  });

  it('recognizes an unlisted public company independently of type', () => {
    expect(check('U17110MH1973PLC019786').decoded?.listingStatus).toBe('Unlisted');
    expect(check('U17110MH1973PLC019786').decoded?.companyType).toBe('Public limited company');
  });

  it('preserves leading zeros in industry and registration numbers', () => {
    const result = check('U01234KA2020PTC000007');
    expect(result.status).toBe('valid');
    expect(result.decoded?.industryCode).toBe('01234');
    expect(result.decoded?.registrationNumber).toBe('000007');
  });

  it('normalizes lowercase and surrounding whitespace without changing the raw input', () => {
    const raw = '  l17110mh1973plc019786\t ';
    const result = check(raw);
    expect(result.status).toBe('valid');
    expect(result.originalInput).toBe(raw);
    expect(result.normalizedInput).toBe(sample);
  });

  it('does not normalize non-ASCII letters or internal whitespace away', () => {
    expect(normalizeIdentifier('ß ＭH 𝟙')).toBe('ß ＭH 𝟙');
    expect(check('L17110MН1973PLC019786').status).toBe('invalid'); // Cyrillic Н
    expect(check('L17110M 1973PLC019786').status).toBe('invalid');
  });

  it('does not reject a five-digit NIC based on an incomplete modern codebook', () => {
    expect(check('U99999KA2020PTC123456').status).toBe('valid');
  });

  it('does not claim a registration number was actually issued', () => {
    expect(check('U72900KA2020PTC000000').decoded?.registrationNumber).toBe('000000');
  });
});

describe('CIN state reference data', () => {
  // Explicit fixtures keep a missing mapping from silently shrinking coverage.
  const expectedStates = [
    ['AN', 'Andaman and Nicobar Islands'], ['AP', 'Andhra Pradesh'],
    ['AR', 'Arunachal Pradesh'], ['AS', 'Assam'], ['BR', 'Bihar'],
    ['CH', 'Chandigarh'], ['CT', 'Chhattisgarh'], ['DD', 'Daman and Diu'],
    ['DL', 'Delhi'], ['DN', 'Dadra and Nagar Haveli'], ['GA', 'Goa'],
    ['GJ', 'Gujarat'], ['HP', 'Himachal Pradesh'], ['HR', 'Haryana'],
    ['JH', 'Jharkhand'], ['JK', 'Jammu and Kashmir'], ['KA', 'Karnataka'],
    ['KL', 'Kerala'], ['LD', 'Lakshadweep'], ['MH', 'Maharashtra'],
    ['ML', 'Meghalaya'], ['MN', 'Manipur'], ['MP', 'Madhya Pradesh'],
    ['MZ', 'Mizoram'], ['NL', 'Nagaland'], ['OR', 'Odisha'], ['PB', 'Punjab'],
    ['PN', 'Maharashtra'], ['PY', 'Puducherry'], ['RJ', 'Rajasthan'], ['SK', 'Sikkim'],
    ['TG', 'Telangana'], ['TN', 'Tamil Nadu'], ['TR', 'Tripura'],
    ['TS', 'Telangana'], ['TZ', 'Tamil Nadu'],
    ['UP', 'Uttar Pradesh'], ['UR', 'Uttarakhand'], ['UT', 'Uttarakhand'], ['WB', 'West Bengal'],
  ] as const;

  it('contains exactly the 40 agreed supported jurisdiction codes', () => {
    expect(Object.keys(STATE_CODES).sort()).toEqual(expectedStates.map(([code]) => code).sort());
  });

  it.each(expectedStates)('recognizes %s as %s independent of state formation year', (code, state) => {
    const result = check(withState(code));
    expect(result.status).toBe('valid');
    expect(result.decoded).toMatchObject({ stateCode: code, state, incorporationYear: 1995 });
  });

  const disputedCodes = ['CG', 'UK', 'OD', 'LA', 'DH'];
  it('keeps disputed codes separate from the primary list', () => {
    expect(Object.keys(DISPUTED_STATE_CODES).sort()).toEqual([...disputedCodes].sort());
    expect(disputedCodes.every(code => !Object.hasOwn(STATE_CODES, code))).toBe(true);
  });

  it.each(disputedCodes)('flags disputed %s without inventing the confirmed state', code => {
    const result = check(withState(code));
    expect(result.status).toBe('needs_verification');
    expect(result.errors).toEqual([]);
    expect(result.warnings).toMatchObject([{ code: 'DISPUTED_STATE_CODE', received: code, positions: [7, 8] }]);
    expect(result.decoded?.stateCode).toBe(code);
    expect(result.decoded?.state).toBeNull();
  });

  // PN/TZ are documented identifiers. TS/UT are synthetic format fixtures
  // for the project owner's alias policy, not claimed registered companies.
  it.each([
    ['U29309PN2017PTC172718', 'PN', 'Maharashtra'],
    ['U52110TZ1989PTC002498', 'TZ', 'Tamil Nadu'],
    ['U62099TS2026PTC123456', 'TS', 'Telangana'],
    ['U62099UT2026PTC012345', 'UT', 'Uttarakhand'],
  ] as const)('accepts alias CIN %s and preserves %s for %s', (cin, code, state) => {
    const result = check(cin);
    expect(result).toMatchObject({
      status: 'valid',
      entityType: 'CIN',
      normalizedInput: cin,
      errors: [],
      warnings: [],
      decoded: { stateCode: code, state },
    });
  });

  it('recognizes a documented pre-2014 Telangana CIN', () => {
    const result = check('U85110TG1984PLC004857');
    expect(result.status).toBe('valid');
    expect(result.decoded?.state).toBe('Telangana');
    expect(result.decoded?.incorporationYear).toBe(1984);
  });

  it('rejects an unknown state code outside the supported/disputed lists', () => {
    const result = check(withState('ZZ'));
    expect(result.status).toBe('invalid');
    expect(result.errors).toMatchObject([{ code: 'UNKNOWN_STATE_CODE', received: 'ZZ', positions: [7, 8] }]);
  });

  it('distinguishes malformed state characters from an unknown alphabetic code', () => {
    expect(check(withState('M1')).errors.map(error => error.code)).toEqual(['INVALID_STATE_FORMAT']);
  });
});

describe('CIN company type reference data', () => {
  const expectedTypes = [
    ['PLC', 'Public limited company'],
    ['PTC', 'Private limited company'],
    ['OPC', 'One Person Company'],
    ['GOI', 'Central Government company'],
    ['SGC', 'State Government company'],
    ['NPL', 'Not-for-profit company (Section 8 / former Section 25)'],
    ['FLC', 'Public limited foreign company incorporated in India'],
    ['FTC', 'Private limited foreign company incorporated in India'],
    ['ULL', 'Public unlimited liability company'],
    ['ULT', 'Private unlimited liability company'],
    ['GAP', 'Public guarantee and association company'],
    ['GAT', 'Private guarantee and association company'],
  ] as const;

  it('contains all 11 government-manual codes plus OPC', () => {
    expect(Object.keys(COMPANY_TYPES).sort()).toEqual(expectedTypes.map(([code]) => code).sort());
  });

  it.each(expectedTypes)('decodes %s as %s', (code, companyType) => {
    const result = check(withType(code));
    expect(result.status).toBe('valid');
    expect(result.decoded).toMatchObject({ companyTypeCode: code, companyType });
  });

  it('rejects unknown classification codes with a field-specific error', () => {
    expect(check(withType('XYZ')).errors.map(error => error.code)).toEqual(['UNKNOWN_COMPANY_TYPE']);
  });

  it('rejects numeric characters inside the classification code', () => {
    expect(check(withType('P1C')).errors.map(error => error.code)).toEqual(['INVALID_COMPANY_TYPE_FORMAT']);
  });
});

describe('CIN dates, errors and ambiguity', () => {
  it.each([
    ['1850', 'valid'], ['1901', 'valid'], ['1940', 'valid'], ['2026', 'valid'],
    ['1849', 'needs_verification'], ['0001', 'needs_verification'],
  ] as const)('handles year %s as %s', (year, status) => {
    expect(check(withYear(year)).status).toBe(status);
  });

  it.each([
    ['0000', 'ZERO_YEAR'],
    ['2027', 'FUTURE_YEAR'],
    ['9999', 'FUTURE_YEAR'],
    ['20A6', 'INVALID_YEAR_FORMAT'],
  ] as const)('reports year %s as %s', (year, code) => {
    expect(check(withYear(year)).errors.map(error => error.code)).toEqual([code]);
  });

  it('uses the calendar year in India by default, including New Year', () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date('2026-12-31T18:31:00Z')); // Jan 1, 2027 in India
      expect(validateIdentifier(withYear('2027')).status).toBe('valid');
      expect(validateIdentifier(withYear('2028')).errors[0]?.code).toBe('FUTURE_YEAR');
    } finally {
      vi.useRealTimers();
    }
  });

  it.each([
    ['X17110MH1973PLC019786', 'INVALID_LISTING_STATUS', 'listingStatus'],
    ['L17A10MH1973PLC019786', 'INVALID_INDUSTRY_CODE', 'industryCode'],
    ['L17110MH1973PLC01978A', 'INVALID_REGISTRATION_NUMBER', 'registrationNumber'],
  ] as const)('reports the exact bad segment in %s', (input, code, field) => {
    const result = check(input);
    expect(result.entityType).toBe('CIN');
    expect(result.status).toBe('invalid');
    expect(result.errors).toMatchObject([{ code, field }]);
    expect(result.decoded).toBeNull();
  });

  it('collects five independent errors, rather than stopping at the first', () => {
    const result = check('X17110ZZ2099ABC01978A');
    expect(result.errors.map(error => error.code)).toEqual([
      'INVALID_LISTING_STATUS', 'UNKNOWN_STATE_CODE', 'FUTURE_YEAR',
      'UNKNOWN_COMPANY_TYPE', 'INVALID_REGISTRATION_NUMBER',
    ]);
    expect(result.status).toBe('invalid');
  });

  it('checks all six segments when every segment is wrong', () => {
    const result = check('X17A10M120A6P1C01978A');
    expect(result.errors.map(error => error.field)).toEqual([
      'listingStatus', 'industryCode', 'stateCode', 'incorporationYear',
      'companyType', 'registrationNumber',
    ]);
  });

  it.each([sample.slice(0, -1), sample + '0', 'L17110MH197PLC019786'])(
    'reports length without cascading false segment errors for %s', input => {
      const result = check(input);
      expect(result.entityType).toBe('CIN');
      expect(result.errors.map(error => error.code)).toEqual(['INVALID_LENGTH']);
      expect(result.decoded).toBeNull();
    },
  );

  it('does not silently remove a space inserted inside a CIN', () => {
    expect(check('L17110MH 1973PLC019786').errors.map(error => error.code)).toEqual([
      'INVALID_LENGTH', 'INTERNAL_WHITESPACE',
    ]);
  });

  it('makes errors take precedence over a disputed state warning', () => {
    const result = check('U72900CG2099PTC123456');
    expect(result.status).toBe('invalid');
    expect(result.errors.map(error => error.code)).toEqual(['FUTURE_YEAR']);
    expect(result.warnings.map(warning => warning.code)).toEqual(['DISPUTED_STATE_CODE']);
    expect(result.decoded).toBeNull();
  });

  it('collects multiple warnings when there are no errors', () => {
    const result = check('U72900CG1800PTC123456');
    expect(result.status).toBe('needs_verification');
    expect(result.warnings.map(warning => warning.code)).toEqual(['DISPUTED_STATE_CODE', 'EARLY_YEAR']);
  });
});
