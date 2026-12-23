/**
 * State-level property tax rates and homeowners insurance averages.
 *
 * Sources:
 *   - Property tax rates: National Conference of State Legislatures (NCSL),
 *     "Property Taxes 101" (2023 effective rates)
 *   - Homeowners insurance: Insurance Information Institute (III),
 *     "Facts + Statistics: Homeowners and renters insurance" (2023 averages)
 *
 * taxRate    — effective annual property tax as a decimal (e.g. 0.012 = 1.20%)
 * monthlyInsurance — average monthly homeowners insurance premium in USD
 */

export interface StateData {
  taxRate: number
  monthlyInsurance: number
}

export const STATE_LOOKUP: Record<string, StateData> = {
  AL: { taxRate: 0.0040, monthlyInsurance: 142 },
  AK: { taxRate: 0.0098, monthlyInsurance: 100 },
  AZ: { taxRate: 0.0063, monthlyInsurance: 100 },
  AR: { taxRate: 0.0062, monthlyInsurance: 142 },
  CA: { taxRate: 0.0073, monthlyInsurance: 100 },
  CO: { taxRate: 0.0051, monthlyInsurance: 142 },
  CT: { taxRate: 0.0196, monthlyInsurance: 100 },
  DE: { taxRate: 0.0057, monthlyInsurance: 75 },
  DC: { taxRate: 0.0085, monthlyInsurance: 75 },
  FL: { taxRate: 0.0083, monthlyInsurance: 258 },
  GA: { taxRate: 0.0092, monthlyInsurance: 117 },
  HI: { taxRate: 0.0028, monthlyInsurance: 42 },
  ID: { taxRate: 0.0063, monthlyInsurance: 75 },
  IL: { taxRate: 0.0205, monthlyInsurance: 100 },
  IN: { taxRate: 0.0085, monthlyInsurance: 100 },
  IA: { taxRate: 0.0153, monthlyInsurance: 100 },
  KS: { taxRate: 0.0138, monthlyInsurance: 175 },
  KY: { taxRate: 0.0086, monthlyInsurance: 100 },
  LA: { taxRate: 0.0055, monthlyInsurance: 208 },
  ME: { taxRate: 0.0109, monthlyInsurance: 75 },
  MD: { taxRate: 0.0099, monthlyInsurance: 92 },
  MA: { taxRate: 0.0114, monthlyInsurance: 100 },
  MI: { taxRate: 0.0154, monthlyInsurance: 100 },
  MN: { taxRate: 0.0111, monthlyInsurance: 100 },
  MS: { taxRate: 0.0065, monthlyInsurance: 175 },
  MO: { taxRate: 0.0097, monthlyInsurance: 142 },
  MT: { taxRate: 0.0084, monthlyInsurance: 100 },
  NE: { taxRate: 0.0153, monthlyInsurance: 142 },
  NV: { taxRate: 0.0060, monthlyInsurance: 75 },
  NH: { taxRate: 0.0204, monthlyInsurance: 75 },
  NJ: { taxRate: 0.0247, monthlyInsurance: 100 },
  NM: { taxRate: 0.0080, monthlyInsurance: 100 },
  NY: { taxRate: 0.0162, monthlyInsurance: 100 },
  NC: { taxRate: 0.0084, monthlyInsurance: 100 },
  ND: { taxRate: 0.0098, monthlyInsurance: 100 },
  OH: { taxRate: 0.0152, monthlyInsurance: 100 },
  OK: { taxRate: 0.0090, monthlyInsurance: 208 },
  OR: { taxRate: 0.0097, monthlyInsurance: 75 },
  PA: { taxRate: 0.0153, monthlyInsurance: 92 },
  RI: { taxRate: 0.0153, monthlyInsurance: 100 },
  SC: { taxRate: 0.0057, monthlyInsurance: 142 },
  SD: { taxRate: 0.0117, monthlyInsurance: 117 },
  TN: { taxRate: 0.0068, monthlyInsurance: 117 },
  TX: { taxRate: 0.0160, monthlyInsurance: 155 },
  UT: { taxRate: 0.0057, monthlyInsurance: 75 },
  VT: { taxRate: 0.0183, monthlyInsurance: 75 },
  VA: { taxRate: 0.0082, monthlyInsurance: 92 },
  WA: { taxRate: 0.0093, monthlyInsurance: 75 },
  WV: { taxRate: 0.0059, monthlyInsurance: 92 },
  WI: { taxRate: 0.0173, monthlyInsurance: 100 },
  WY: { taxRate: 0.0057, monthlyInsurance: 100 },
  // National average — used as fallback
  DEFAULT: { taxRate: 0.0107, monthlyInsurance: 110 },
}

/** Returns state data for a given two-letter state code, falling back to national averages. */
export function getStateData(stateCode: string): StateData {
  const key = stateCode.toUpperCase().trim()
  return STATE_LOOKUP[key] ?? STATE_LOOKUP['DEFAULT']
}

/** Sorted list of all states + DC for the <select> dropdown. */
export const STATE_OPTIONS: { value: string; label: string }[] = [
  { value: 'AL', label: 'Alabama' },
  { value: 'AK', label: 'Alaska' },
  { value: 'AZ', label: 'Arizona' },
  { value: 'AR', label: 'Arkansas' },
  { value: 'CA', label: 'California' },
  { value: 'CO', label: 'Colorado' },
  { value: 'CT', label: 'Connecticut' },
  { value: 'DE', label: 'Delaware' },
  { value: 'DC', label: 'District of Columbia' },
  { value: 'FL', label: 'Florida' },
  { value: 'GA', label: 'Georgia' },
  { value: 'HI', label: 'Hawaii' },
  { value: 'ID', label: 'Idaho' },
  { value: 'IL', label: 'Illinois' },
  { value: 'IN', label: 'Indiana' },
  { value: 'IA', label: 'Iowa' },
  { value: 'KS', label: 'Kansas' },
  { value: 'KY', label: 'Kentucky' },
  { value: 'LA', label: 'Louisiana' },
  { value: 'ME', label: 'Maine' },
  { value: 'MD', label: 'Maryland' },
  { value: 'MA', label: 'Massachusetts' },
  { value: 'MI', label: 'Michigan' },
  { value: 'MN', label: 'Minnesota' },
  { value: 'MS', label: 'Mississippi' },
  { value: 'MO', label: 'Missouri' },
  { value: 'MT', label: 'Montana' },
  { value: 'NE', label: 'Nebraska' },
  { value: 'NV', label: 'Nevada' },
  { value: 'NH', label: 'New Hampshire' },
  { value: 'NJ', label: 'New Jersey' },
  { value: 'NM', label: 'New Mexico' },
  { value: 'NY', label: 'New York' },
  { value: 'NC', label: 'North Carolina' },
  { value: 'ND', label: 'North Dakota' },
  { value: 'OH', label: 'Ohio' },
  { value: 'OK', label: 'Oklahoma' },
  { value: 'OR', label: 'Oregon' },
  { value: 'PA', label: 'Pennsylvania' },
  { value: 'RI', label: 'Rhode Island' },
  { value: 'SC', label: 'South Carolina' },
  { value: 'SD', label: 'South Dakota' },
  { value: 'TN', label: 'Tennessee' },
  { value: 'TX', label: 'Texas' },
  { value: 'UT', label: 'Utah' },
  { value: 'VT', label: 'Vermont' },
  { value: 'VA', label: 'Virginia' },
  { value: 'WA', label: 'Washington' },
  { value: 'WV', label: 'West Virginia' },
  { value: 'WI', label: 'Wisconsin' },
  { value: 'WY', label: 'Wyoming' },
]
