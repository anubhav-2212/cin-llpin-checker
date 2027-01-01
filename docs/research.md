# CIN and LLPIN research

**Research date:** 31 December 2026

**Scope:** Offline decoding and format validation of Indian domestic company CINs and LLPINs. No registry lookup.

## 1. Source hierarchy and evidence

The implementation uses government documentation where available, cross-checks secondary CIN-specific references, and explicitly records unresolved alternatives. The reviewed sources do **not** constitute an exhaustive official codebook for every historical CIN. Do not confuse general ISO, GST, vehicle or postal abbreviations with codes actually found in a CIN.

| ID | Source | What it supports |
|---|---|---|
| S1 | [MCA Corporate Data Management metadata, CIN field, p. 1](https://www.mcacdm.nic.in/docs/metadata.pdf) | The six CIN segments, positions, L/U, NIC, state, incorporation year, company classification, registration number. |
| S2 | [MoSPI Annual Survey of Industries 2023–24 instruction manual, ownership codes, printed pp. 21–22](https://mospi.gov.in/sites/default/files/publication_reports/ASI/Instruction-Manual-2023-24.pdf#page=24) | Eleven ownership codes, including FLC, FTC, ULL, ULT, GAP, GAT and NPL. English version used for exact codes. |
| S3 | [MCA published company list, entries 4226 and 4249, p. 79](https://www.mca.gov.in/Ministry/pdf/STK5ListOfCOSearchable.pdf#page=79) | Primary examples of company CINs containing OPC, including U51909AP2014OPC095157. Inclusion in this historical list does not establish active status. |
| S4 | [MCA monthly newsletter, June 2014, p. 2](https://www.mca.gov.in/Ministry/pdf/Monthly_Newsletter_June_2014.pdf#page=2) | MCA reassigned the state segment AP to TG for companies registered in newly formed Telangana. |
| S5 | [Ofin Legal CIN/LLPIN decoding reference](https://ofinlegal.com/tools-calculators/cin-llpin-lookup/) | Secondary CIN-specific list of 36 state codes; CT, UR, TG, OR, DD and DN; LLPIN pattern; CIN changes over time. Its FLC definition conflicts with S2. |
| S6 | [CS Pratik K Shah CIN format guide](https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/) | Secondary comparison: lists CG and UT instead of CT and UR. Also lists OR, TG, DD and DN. |
| S7 | [Iskcon Strips compliance letter, p. 1](https://iskconstrips.com/DOC/EC%20Compliance-%28October-2022%20to%20March-2023%29-Iskcon%20Strips%20Pvt.%20Ltd%20.doc_compressed_submitted.pdf#page=1) | First-party document showing a CIN with CT for a company in Chhattisgarh (printed with separators). |
| S8 | [ZaubaCorp Uttarakhand company list](https://www.zaubacorp.com/companies-list/nic-nic-729/state-UTTARAKHAND/companytype-ULT-company.html) | Secondary registry-derived example U74900UR2011ULT033384 supporting UR. |
| S9 | [MCA CDM company master details](https://mcacdm.nic.in/company-master-details) | Lists historical state names, the two pre-merger UT names and Ladakh as a geographical filter. It does not establish LA as a CIN state code. |
| S10 | [MCA Revised filing steps and FAQs of Form 3 LLP, p. 4](https://www.mca.gov.in/content/dam/mca/pdf/Revised-Filing-Steps-and-FAQs-of-Form-3-LLP-20230607.pdf#page=4) | MCA example of LLPIN AAA-1111; distinguishes LLPIN from FLLPIN and CIN. |
| S11 | [MCA company/LLP master-data help, p. 24](https://www.mca.gov.in/Ministry/pdf/MCAV2Release2_Help.pdf#page=24) | Official lookup uses an identifier or entity name to retrieve registry details. |
| S12 | [Supreme Court judgment, 26 March 2021, para. 15.16](https://api.sci.gov.in/supremecourt/2020/212/212_2020_31_1503_27229_Judgement_26-Mar-2021.pdf#page=104) | Historical context for the 1850 general registration legislation. The app uses this as a review threshold, not as a legal cutoff. |
| S13 | [Telangana RERA filing, p. 19](https://rerait.telangana.gov.in/PrintPreview/GetUserDocumentFileContent?CerRoleID=1&CerUserID=36860&CurrentUserID=0&Division=1&ID=133880&ProjectId=3866%2F1&RoleID=1#page=19) | Publicly filed MCA record showing U85110TG1984PLC004857, a TG CIN whose incorporation year predates Telangana. |
| S14 | [2019 Union Territory Merger Act, Gazette p. 2](https://egazette.gov.in/WriteReadData/2019/214565.pdf#page=2); [ECI Atlas](https://www.eci.gov.in/EBooks/eci-atlas/files/basic-html/page76.html) | The Daman and Diu / Dadra and Nagar Haveli merger and Jammu and Kashmir / Ladakh reorganisation. These are jurisdictional changes, not CIN code specifications. |
| S15 | [ISO 3166-2:IN history (secondary)](https://en.wikipedia.org/wiki/ISO_3166-2%3AIN); [general administrative abbreviations in a study](https://journals.plos.org/plosmedicine/article/file?id=10.1371%2Fjournal.pmed.1002801&type=printable#page=11) | Evidence that LA, DH, OD, TS and UK can occur in other coding systems; no proof of use as MCA CIN codes. |
| S16 | [India LEI registry listing](https://indialei.in/detailed-information/345364/3358006DOWDMWK8ZU869/dnh-and-dd-power-corporation-limited/) | Registry-derived example U40100DN2012GOI000405 for the merged territory, supporting continued acceptance of DN. |
| S17 | [Lok Bhavan Mizoram state/UT foundation dates](https://rajbhavan.mizoram.gov.in/mizoram-governor-leads-celebration-of-foundation-day-of-17-states-and-union-territories/) | Chhattisgarh, Jharkhand and Uttarakhand formation in 2000; Jammu and Kashmir and Ladakh as UTs in 2019. |

## 2. CIN format

Example: `L | 17110 | MH | 1973 | PLC | 019786`

| 1-based positions | Width | Meaning | Checks |
|---|---:|---|---|
| 1 | 1 | Listing status | L (Listed) or U (Unlisted). |
| 2–6 | 5 | Industry/NIC code | Five ASCII digits; preserve zeros. |
| 7–8 | 2 | Registration jurisdiction | Two ASCII letters; reference policy below. |
| 9–12 | 4 | Incorporation year | Four ASCII digits; reject 0000 and future years. Flag years before 1850 for review. |
| 13–15 | 3 | Company classification (ownership/type) | Three ASCII letters and a supported classification. |
| 16–21 | 6 | Registration serial | Six ASCII digits; preserve zeros. |

Exactly 21 characters after trimming surrounding whitespace and uppercasing ASCII letters. No spaces or punctuation inside a CIN. The two numeric identifiers are strings, not integers.

**NIC limitation:** S1 describes NIC and S2 refers to NIC-2004. Historic and newer records can use different classification schemes. We do not have a verified cross-version NIC dataset, so check the five-digit format only. A code such as 99999 passing this test is not proof of an allocated NIC. No industry description is fabricated.

**Calendar rule:** The current year uses Asia/Kolkata time, not a hard-coded year. Years before 1850 are flagged rather than rejected because the project has no authoritative historical lower bound. The year threshold is an explicit conservative project policy, not an MCA rule.

**No invented cross-field restrictions:** Public does not mean listed. Listing, jurisdiction, and class can change after incorporation. No check compares incorporation year to the date a state or class was created. The app does not assert a serial has been assigned, or that a particular listing/type combination exists.

## 3. State/UT mapping

Primary mapping: 36 codes, including historic jurisdiction names, chosen from S5 and cross-checked against S6–S9 and S16 where relevant. This count is a count of **supported CIN codes**, not a count of today's distinct states/UTs.

| Code | Display name |
|---|---|
| AN | Andaman and Nicobar Islands |
| AP | Andhra Pradesh |
| AR | Arunachal Pradesh |
| AS | Assam |
| BR | Bihar |
| CH | Chandigarh |
| CT | Chhattisgarh |
| DD | Daman and Diu |
| DL | Delhi |
| DN | Dadra and Nagar Haveli |
| GA | Goa |
| GJ | Gujarat |
| HP | Himachal Pradesh |
| HR | Haryana |
| JH | Jharkhand |
| JK | Jammu and Kashmir |
| KA | Karnataka |
| KL | Kerala |
| LD | Lakshadweep |
| MH | Maharashtra |
| ML | Meghalaya |
| MN | Manipur |
| MP | Madhya Pradesh |
| MZ | Mizoram |
| NL | Nagaland |
| OR | Odisha |
| PB | Punjab |
| PY | Puducherry |
| RJ | Rajasthan |
| SK | Sikkim |
| TG | Telangana |
| TN | Tamil Nadu |
| TR | Tripura |
| UP | Uttar Pradesh |
| UR | Uttarakhand |
| WB | West Bengal |

### Decision: disputed and unconfirmed alternatives

The project owner chose to use the commonly documented CIN codes and flag disputed alternatives as **Needs verification**, rather than rejecting potentially genuine older identifiers. The disputed list is deliberately separate from the primary map. A possible state is mentioned in the warning, not presented as a confirmed decoded state. Never rewrite an input to the primary code.

| Code | Possible interpretation | Decision and evidence |
|---|---|---|
| CG | Chhattisgarh | S6 lists CG; S5 and the first-party example S7 support CT. Flag CG. |
| UT | Uttarakhand | S6 lists UT; S5 and registry-derived example S8 support UR. Flag UT. |
| UK | Uttarakhand | General abbreviation, not verified as a CIN code (S15). Flag UK. |
| TZ | Telangana | Candidate raised during planning; not corroborated by an MCA source. S4 explicitly establishes TG. Flag TZ. |
| TS | Telangana | General abbreviation (S15); S4 establishes TG. Flag TS. |
| OD | Odisha | General abbreviation (S15); both CIN guides list OR. Flag OD. |
| LA | Ladakh | S9 lists Ladakh as a filter, and S15 identifies LA as a subdivision code. No verified evidence that LA is used in a CIN. Flag LA. |
| DH | Dadra and Nagar Haveli and Daman and Diu | Modern subdivision code (S15), not shown to be an MCA CIN code. Accept older DD/DN; flag DH. |

Any other two-letter code (e.g. ZZ) is an error **against our supported reference list**, not a claim that no such code has ever been issued. The message explicitly directs users with a historical record to MCA. If new documentary evidence emerges, add the code to the disputed or primary data map and add a test. It is better to revise the list than silently reinterpret identifiers.

### Historical cases

- In 2000, Chhattisgarh, Jharkhand and Uttarakhand separated from MP, BR and UP respectively. Do not reject an older incorporation year plus a newer jurisdiction code.
- Odisha/Orissa and Puducherry/Pondicherry: display the newer names while retaining the established OR and PY codes. Uttarakhand was formerly Uttaranchal; retain UR as supported and UT/UK as unconfirmed.
- Telangana separated from Andhra Pradesh in 2014. MCA explicitly updated affected CINs from AP to TG (S4). Both codes remain supported. The real example in S13 has TG and year 1984; it must pass the format check.
- Jammu and Kashmir and Ladakh became separate UTs in 2019 (S14, S17). Accept JK without claiming it identifies the exact present-day location; LA remains unconfirmed.
- Dadra and Nagar Haveli and Daman and Diu merged into one UT in 2020 (S14). Preserve DD and DN as recorded jurisdiction labels. Do not force a modern combined code or reject records using these codes; flag DH.

These names describe the code in the submitted CIN, not necessarily today's physical registered office. Verifying the current address and legal status requires actual master data.

## 4. Company classifications

12 supported codes: the 11 in the English government manual S2, plus OPC evidenced in S3.

| Code | Display interpretation | Evidence |
|---|---|---|
| PLC | Public limited company | S2 |
| PTC | Private limited company | S2 |
| OPC | One Person Company | S3 |
| GOI | Central Government company | S2 |
| SGC | State Government company | S2 |
| NPL | Not-for-profit company (Section 8 / former Section 25) | S2, S5 |
| FLC | Public limited foreign company incorporated in India | S2 |
| FTC | Private limited foreign company incorporated in India | S2 |
| ULL | Public unlimited liability company | S2 |
| ULT | Private unlimited liability company | S2 |
| GAP | Public guarantee and association company | S2 |
| GAT | Private guarantee and association company | S2 |

**Conflict resolved:** S5 describes FLC as a financial lease company, while S2 defines it as a public limited foreign company incorporated in India. Use the government manual rather than copy a secondary definition. FTC also follows S2's narrower wording. The abbreviated terms PLC and PTC use plain display labels; the government manual specifies Indian non-government companies.

NPL includes older Section 25 and modern Section 8 terminology. Do not reject an early year combined with a newer legal class solely on that basis: company conversions exist. An unrecognised classification such as XYZ is invalid against this supported list; historical exceptions can be reviewed using MCA master data.

## 5. LLPIN

Example: `AAA-1234`. Three ASCII letters, one literal ASCII hyphen, four ASCII digits, eight characters total (S5, S10). No checksum or reliable state/year decoding is documented in the reviewed sources.

| Field | Decodable? |
|---|---|
| Entity kind | LLP (Limited Liability Partnership) |
| Letter and numeric series | Yes; retain as strings |
| State | No — not encoded |
| Incorporation year | No — not encoded |
| Listing status | Not applicable to LLPIN |
| Registration status, name, PAN, directors | No — registry lookup needed |

Do not claim a numeric series is issued, infer year from the sequence, fix a missing hyphen, normalize Unicode to ASCII, or support foreign FCRN/FLLPIN formats without evidence.

## 6. Outcome semantics and exclusions

| Outcome | Meaning |
|---|---|
| Valid format | All supported structural and reference checks pass. Does not establish entity existence, allocation of codes or current status. |
| Needs verification | No hard errors, but an explicitly disputed jurisdiction code or pre-1850 year requires review. |
| Invalid | At least one structural failure, impossible/future year or unsupported reference code. Invalid takes precedence even if warnings also exist. |

No MCA network request, NIC enumeration, registration-number allocation check, existence/status lookup, legal opinion, or official certification. The assignment is deliberately a client-side decoder. Do not use “verified company” as an outcome.
