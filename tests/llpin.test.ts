import { describe, expect, it } from 'vitest';
import { validateIdentifier } from '../src/lib';

describe('LLPIN validation', () => {
  it('decodes the example without inventing company information', () => {
    const result = validateIdentifier('AAA-1234');
    expect(result).toMatchObject({ entityType: 'LLPIN', status: 'valid', errors: [], warnings: [] });
    expect(result.decoded).toEqual({
      entity: 'LLP',
      listingStatus: null,
      stateCode: null,
      state: null,
      industryCode: null,
      incorporationYear: null,
      companyTypeCode: null,
      companyType: 'Limited Liability Partnership',
      registrationNumber: null,
      llpSeries: 'AAA',
      llpNumber: '1234',
    });
  });

  it.each(['aaa-1234', '  ABC-0001  ', 'ZZZ-9999'])('handles %s', input => {
    expect(validateIdentifier(input).status).toBe('valid');
  });

  it('preserves leading zeros in the number series', () => {
    expect(validateIdentifier('AAA-0001').decoded?.llpNumber).toBe('0001');
  });

  it.each([
    ['AAA1234', ['INVALID_LENGTH', 'INVALID_LLP_SEPARATOR']],
    ['AAA123', ['INVALID_LENGTH', 'INVALID_LLP_SEPARATOR', 'INVALID_LLP_NUMBER']],
    ['AAA_1234', ['INVALID_LLP_SEPARATOR']],
    ['AAA–1234', ['INVALID_LLP_SEPARATOR']],
    ['AAA—12345', ['INVALID_LENGTH', 'INVALID_LLP_SEPARATOR', 'INVALID_LLP_NUMBER']],
    ['AAA--1234', ['INVALID_LENGTH', 'INVALID_LLP_SEPARATOR']],
    ['AB-1234', ['INVALID_LENGTH', 'INVALID_LLP_SERIES']],
    ['AAAA-1234', ['INVALID_LENGTH', 'INVALID_LLP_SERIES']],
    ['AAA-123', ['INVALID_LENGTH', 'INVALID_LLP_NUMBER']],
    ['AAA-12345', ['INVALID_LENGTH', 'INVALID_LLP_NUMBER']],
    ['A1A-1234', ['INVALID_LLP_SERIES']],
    ['AAA-12A4', ['INVALID_LLP_NUMBER']],
    ['A1A-12A4', ['INVALID_LLP_SERIES', 'INVALID_LLP_NUMBER']],
    ['AAA-１２３４', ['INVALID_LLP_NUMBER']],
    ['AAA-12#45', ['INVALID_LENGTH', 'INVALID_LLP_NUMBER']],
    ['AAA -1234', ['INVALID_LENGTH', 'INVALID_LLP_SERIES']],
    ['AAA-12345678901234567', ['INVALID_LENGTH', 'INVALID_LLP_NUMBER']],
  ] as const)('reports the expected errors for %s', (input, codes) => {
    const result = validateIdentifier(input);
    expect(result.entityType).toBe('LLPIN');
    expect(result.status).toBe('invalid');
    expect(result.errors.map(error => error.code)).toEqual(codes);
    expect(result.decoded).toBeNull();
  });

  it('does not silently convert Unicode or substitute hyphens', () => {
    expect(validateIdentifier('ＡＡＡ-1234').status).toBe('invalid');
    expect(validateIdentifier('AAA–1234').normalizedInput).toBe('AAA–1234');
  });
});
