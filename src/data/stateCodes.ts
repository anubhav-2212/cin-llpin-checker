/**
 * Supported CIN jurisdiction codes (not vehicle, ISO, or GST codes).
 * Multiple jurisdiction codes can map to a single state (e.g. MH/PN).
 * This is a curated list, not an exhaustive official MCA codebook.
 * Evidence and historical caveats: docs/research.md.
 */
export const STATE_CODES: Readonly<Record<string, string>> = Object.freeze({
  AN: 'Andaman and Nicobar Islands',
  AP: 'Andhra Pradesh',
  AR: 'Arunachal Pradesh',
  AS: 'Assam',
  BR: 'Bihar',
  CH: 'Chandigarh',
  CT: 'Chhattisgarh',
  DD: 'Daman and Diu',
  DL: 'Delhi',
  DN: 'Dadra and Nagar Haveli',
  GA: 'Goa',
  GJ: 'Gujarat',
  HP: 'Himachal Pradesh',
  HR: 'Haryana',
  JH: 'Jharkhand',
  JK: 'Jammu and Kashmir',
  KA: 'Karnataka',
  KL: 'Kerala',
  LD: 'Lakshadweep',
  MH: 'Maharashtra',
  ML: 'Meghalaya',
  MN: 'Manipur',
  MP: 'Madhya Pradesh',
  MZ: 'Mizoram',
  NL: 'Nagaland',
  OR: 'Odisha',
  PB: 'Punjab',
  PN: 'Maharashtra', // Pune ROC
  PY: 'Puducherry',
  RJ: 'Rajasthan',
  SK: 'Sikkim',
  TG: 'Telangana',
  TN: 'Tamil Nadu',
  TR: 'Tripura',
  TS: 'Telangana', // Compatibility alias; see evidence limitations in research.md.
  TZ: 'Tamil Nadu', // Coimbatore ROC
  UP: 'Uttar Pradesh',
  UR: 'Uttarakhand',
  UT: 'Uttarakhand', // Compatibility alias; see research.md.
  WB: 'West Bengal',
});

interface DisputedState {
  candidate: string;
  note: string;
}

/** Do not silently substitute these plausible but unconfirmed CIN codes. */
export const DISPUTED_STATE_CODES: Readonly<Record<string, DisputedState>> = Object.freeze({
  CG: { candidate: 'Chhattisgarh', note: 'CT is our supported CIN code.' },
  UK: { candidate: 'Uttarakhand', note: 'UR and UT are supported; UK is a general abbreviation.' },
  OD: { candidate: 'Odisha', note: 'OR is our supported CIN code.' },
  LA: { candidate: 'Ladakh', note: 'LA is a subdivision abbreviation; its use in CINs is unconfirmed.' },
  DH: { candidate: 'Dadra and Nagar Haveli and Daman and Diu', note: 'DD and DN are supported CIN codes; use of DH in CINs is unconfirmed.' },
});
