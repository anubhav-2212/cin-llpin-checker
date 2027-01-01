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
| S18 | [MCA INC-22 instruction kit, section 4.3, p. 15](https://www.mca.gov.in/content/dam/mca-aem-forms/instructionkits/Instruction%20Kit_INC-22.pdf#page=15) | Transferring to another ROC even within the same state can result in a new CIN. |
| S19 | [MACFOS incorporation certificate, p. 2, Invest India](https://static.investindia.gov.in/s3fs-public/2022-09/MOA_compressed.pdf#page=2) | Published MCA-issued certificate shows U29309PN2017PTC172718 and a Maharashtra registered address. |
| S20 | [Servalakshmi Paper draft offer document, p. 117, SEBI](https://www.sebi.gov.in/sebi_data/attachdocs/1287469544689.pdf#page=117) | Identifies Servall Engineering Works' U52110TZ1989PTC002498, Coimbatore ROC, and a Tamil Nadu registered address. |
| S21 | [Telangana Government note, 17 May 2024](https://tgswc.telangana.gov.in/wp-content/uploads/2024/05/U.O.Note_.No_.4634-Dt.17.05.2024-TS-to-TG.pdf) | Confirms TS and TG have been used in state nomenclature; does not itself prove that TS was issued as a CIN segment. |
| S22 | [Tax Concept, report on TS-to-TG CIN updates](https://taxconcept.net/mca-roc/mca-update-orders-update-of-corporate-identification-numbers-from-ts-to-tg/) | Secondary reporting of CIN-specific TS usage. No individual TS CIN was independently verified in this review. |
| S23 | [MCA quarterly bulletin, April–June 2024, Table 13](https://www.mca.gov.in/bin/dms/getdocument?mds=ufb472J7Xw4%252BNuStNOdCTQ%253D%253D&type=open#page=21) | Lists TS as a statistical state abbreviation; this is not itself an issued-CIN codebook. |
| S24 | [PIB/MCA announcement, 31 December 2025](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2210213&lang=2&reg=48) | Announces new ROC offices effective 16 February 2026. Office structure may evolve; it is not an exhaustive CIN code list. |

## 2. CIN format

Example: `L | 17110 | MH | 1973 | PLC | 019786`

| 1-based positions | Width | Meaning | Checks |
|---|---:|---|---|
| 1 | 1 | Listing status | L (Listed) or U (Unlisted). |
| 2–6 | 5 | Industry/NIC code | Five ASCII digits; preserve zeros. |
| 7–8 | 2 | Registration jurisdiction (state / ROC-associated code) | Two ASCII letters; multiple codes may represent the same state; reference policy below. |
| 9–12 | 4 | Incorporation year | Four ASCII digits; reject 0000 and future years. Flag years before 1850 for review. |
| 13–15 | 3 | Company classification (ownership/type) | Three ASCII letters and a supported classification. |
| 16–21 | 6 | Registration serial | Six ASCII digits; preserve zeros. |

Exactly 21 characters after trimming surrounding whitespace and uppercasing ASCII letters. No spaces or punctuation inside a CIN. The two numeric identifiers are strings, not integers.

**NIC limitation:** S1 describes NIC and S2 refers to NIC-2004. Historic and newer records can use different classification schemes. We do not have a verified cross-version NIC dataset, so check the five-digit format only. A code such as 99999 passing this test is not proof of an allocated NIC. No industry description is fabricated.

**Calendar rule:** The current year uses Asia/Kolkata time, not a hard-coded year. Years before 1850 are flagged rather than rejected because the project has no authoritative historical lower bound. The year threshold is an explicit conservative project policy, not an MCA rule.

**No invented cross-field restrictions:** Public does not mean listed. Listing, jurisdiction, and class can change after incorporation. No check compares incorporation year to the date a state or class was created. The app does not assert a serial has been assigned, or that a particular listing/type combination exists.

## 3. State/UT mapping

Supported mapping: **40 codes**, including historic jurisdiction names and ROC/compatibility aliases. The original 36-code list came from S5 and was cross-checked against S6–S9 and S16 where relevant. Following the project owner's cross-check, PN, TZ, TS and UT have been added to the supported list. This is a count of codes, not a count of today's distinct states/UTs.

**Correction from review:** the earlier assumption of a single CIN code per state was incomplete. MCA metadata (S1) labels characters 7–8 the registration state code, but MCA's INC-22 kit (S18) confirms that moving between ROCs in one state can trigger a new CIN, and S19–S20 document actual PN and TZ identifiers. Thus these two characters may be ROC-specific, not exclusively a state abbreviation; they should not be treated as a universal code identifying the exact current ROC. Decode the state through a many-to-one mapping, preserve the input code, and do not infer an office for every code.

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
| PN | Maharashtra (Pune ROC code; state display: Maharashtra) |
| PY | Puducherry |
| RJ | Rajasthan |
| SK | Sikkim |
| TG | Telangana |
| TN | Tamil Nadu |
| TR | Tripura |
| TS | Telangana (compatibility alias) |
| TZ | Tamil Nadu (Coimbatore ROC code; state display: Tamil Nadu) |
| UP | Uttar Pradesh |
| UR | Uttarakhand |
| UT | Uttarakhand (compatibility alias) |
| WB | West Bengal |

### Alias evidence and regression fixtures

| State | Supported codes | Regression example using alternate code | Evidence and policy |
|---|---|---|---|
| Maharashtra | MH, PN | `U29309PN2017PTC172718` | Actual published incorporation certificate (S19); PN was previously missing. |
| Tamil Nadu | TN, TZ | `U52110TZ1989PTC002498` | Actual historical CIN in SEBI filing (S20). TZ was previously incorrectly suspected to mean Telangana; it maps to Tamil Nadu. |
| Telangana | TG, TS | `U62099TS2026PTC123456` | **Synthetic format fixture.** S21–S23 support the abbreviation and/or secondary reporting of CIN usage; S4 confirms TG in 2014. Accepted as a compatibility alias at the project owner's request, although an individual issued TS CIN was not independently corroborated in this review. |
| Uttarakhand | UR, UT | `U62099UT2026PTC012345` | **Synthetic format fixture.** S6 describes UT as a CIN code; S5/S8 support UR. Accepted as a compatibility alias at the project owner's request; an individual issued UT CIN was not independently corroborated. |

All four alias fixtures return **Valid format** under the project's policy. The synthetic strings are deliberately not claimed to identify registered entities. Tests assert the state, the original code and the absence of hard errors or warnings; a mixed batch test ensures identifiers using different codes are not treated as duplicates. TG, TN, MH and UR continue to pass as before.

S24 documents additional ROC offices effective in 2026. The current mapping update covers the four requested aliases; future office-code revisions should be backed by actual CIN records and tests. The table is still not exhaustive.

### Decision: disputed and unconfirmed alternatives

The project owner chose to use the commonly documented CIN codes and flag disputed alternatives as **Needs verification**, rather than rejecting potentially genuine older identifiers. After moving the accepted aliases, five codes remain disputed. The disputed list is deliberately separate from the supported map. A possible state is mentioned in the warning, not presented as a confirmed decoded state. Never rewrite an input to the primary code.

| Code | Possible interpretation | Decision and evidence |
|---|---|---|
| CG | Chhattisgarh | S6 lists CG; S5 and the first-party example S7 support CT. Flag CG. |
| UK | Uttarakhand | General abbreviation, not verified as a CIN code (S15). Flag UK. |
| OD | Odisha | General abbreviation (S15); both CIN guides list OR. Flag OD. |
| LA | Ladakh | S9 lists Ladakh as a filter, and S15 identifies LA as a subdivision code. No verified evidence that LA is used in a CIN. Flag LA. |
| DH | Dadra and Nagar Haveli and Daman and Diu | Modern subdivision code (S15), not shown to be an MCA CIN code. Accept older DD/DN; flag DH. |

Any other two-letter code (e.g. ZZ) is an error **against our supported reference list**, not a claim that no such code has ever been issued. The message explicitly directs users with a historical record to MCA. If new documentary evidence emerges, add the code to the disputed or primary data map and add a test. It is better to revise the list than silently reinterpret identifiers.

### Historical cases

- In 2000, Chhattisgarh, Jharkhand and Uttarakhand separated from MP, BR and UP respectively. Do not reject an older incorporation year plus a newer jurisdiction code.
- Odisha/Orissa and Puducherry/Pondicherry: display the newer names while retaining the established OR and PY codes. Uttarakhand was formerly Uttaranchal; accept UR and UT under the alias policy, and keep UK disputed.
- Telangana separated from Andhra Pradesh in 2014. MCA explicitly updated affected CINs from AP to TG (S4). AP and TG remain supported, and TS is accepted as a compatibility alias. The real example in S13 has TG and year 1984; it must pass the format check.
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
