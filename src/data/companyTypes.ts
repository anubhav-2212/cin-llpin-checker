/** Government ASI 2023–24 manual plus OPC evidenced by MCA records.
 * See docs/research.md for conflicting definitions and historical context.
 */
export const COMPANY_TYPES: Readonly<Record<string, string>> = Object.freeze({
  PLC: 'Public limited company',
  PTC: 'Private limited company',
  OPC: 'One Person Company',
  GOI: 'Central Government company',
  SGC: 'State Government company',
  NPL: 'Not-for-profit company (Section 8 / former Section 25)',
  FLC: 'Public limited foreign company incorporated in India',
  FTC: 'Private limited foreign company incorporated in India',
  ULL: 'Public unlimited liability company',
  ULT: 'Private unlimited liability company',
  GAP: 'Public guarantee and association company',
  GAT: 'Private guarantee and association company',
});
