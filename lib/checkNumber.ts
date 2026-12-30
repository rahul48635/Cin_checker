export type Result = {
  input: string;
  value: string;
  kind: "Company" | "LLP";
  valid: boolean;
  errors: string[];
  warnings: string[];
  details?: { listing: string; state: string; year: string; type: string };
};

const STATES: Record<string, string> = {
  AN: "Andaman and Nicobar", AP: "Andhra Pradesh", AR: "Arunachal Pradesh", AS: "Assam",
  BR: "Bihar", CH: "Chandigarh", CG: "Chhattisgarh", CT: "Chhattisgarh",
  DD: "Daman and Diu", DL: "Delhi", DN: "Dadra and Nagar Haveli", GA: "Goa",
  GJ: "Gujarat", HP: "Himachal Pradesh", HR: "Haryana", JH: "Jharkhand",
  JK: "Jammu and Kashmir", KA: "Karnataka", KL: "Kerala", LA: "Ladakh",
  LD: "Lakshadweep", MH: "Maharashtra", ML: "Meghalaya", MN: "Manipur",
  MP: "Madhya Pradesh", MZ: "Mizoram", NL: "Nagaland", OD: "Odisha", OR: "Odisha",
  PB: "Punjab", PY: "Puducherry", RJ: "Rajasthan", SK: "Sikkim", TG: "Telangana",
  TS: "Telangana", TN: "Tamil Nadu", TR: "Tripura", UK: "Uttarakhand",
  UR: "Uttarakhand", UT: "Uttarakhand", UP: "Uttar Pradesh", WB: "West Bengal",
};

const TYPES: Record<string, string> = {
  PLC: "Public limited company",
  PTC: "Private limited company",
  OPC: "One person company",
  GOI: "Government of India company",
  SGC: "State government company",
  FLC: "Public company, subsidiary of a foreign company",
  FTC: "Private company, subsidiary of a foreign company",
  NPL: "Not-for-profit company",
  GAP: "Public company with guarantee",
  GAT: "Private company with guarantee",
  ULL: "Public unlimited company",
  ULT: "Private unlimited company",
};

function checkLlp(input: string, value: string): Result {
  const errors: string[] = [];
  if (/^[A-Z]{3}\d{4}$/.test(value)) errors.push(`Missing the hyphen: it should be ${value.slice(0, 3)}-${value.slice(3)}`);
  else if (value.length !== 8) errors.push(`An LLP number has 8 characters, this has ${value.length}`);
  else {
    if (!/^[A-Z]{3}/.test(value)) errors.push(`First three characters must be letters, got "${value.slice(0, 3)}"`);
    if (value[3] !== "-") errors.push(`Fourth character must be a hyphen, got "${value[3]}"`);
    if (!/^\d{4}$/.test(value.slice(4))) errors.push(`Last four characters must be digits, got "${value.slice(4)}"`);
  }
  const valid = errors.length === 0;
  return {
    input, value, kind: "LLP", valid, errors, warnings: [],
    details: valid
      ? { listing: "Unlisted", state: "Not in the number", year: "Not in the number", type: "Limited liability partnership" }
      : undefined,
  };
}

function checkCin(input: string, value: string): Result {
  const base = { input, value, kind: "Company" as const, warnings: [] as string[] };
  if (value.length !== 21) {
    return { ...base, valid: false, errors: [`A company number (CIN) has 21 characters, this has ${value.length}`] };
  }

  const listing = value[0];
  const industry = value.slice(1, 6);
  const state = value.slice(6, 8);
  const year = value.slice(8, 12);
  const type = value.slice(12, 15);
  const serial = value.slice(15);
  const errors: string[] = [];

  if (listing !== "L" && listing !== "U") errors.push(`First letter must be L or U, got "${listing}"`);
  if (!/^\d{5}$/.test(industry)) errors.push(`Characters 2-6 (industry code) must be digits, got "${industry}"`);
  if (!STATES[state]) errors.push(`"${state}" (characters 7-8) is not a state code`);
  if (!/^\d{4}$/.test(year)) errors.push(`Characters 9-12 (year) must be digits, got "${year}"`);
  else if (Number(year) < 1850 || Number(year) > new Date().getFullYear()) errors.push(`${year} is not a possible year of incorporation`);
  if (!TYPES[type]) errors.push(`"${type}" (characters 13-15) is not a company type`);
  if (!/^\d{6}$/.test(serial)) errors.push(`Last six characters (registration number) must be digits, got "${serial}"`);

  if (errors.length) return { ...base, valid: false, errors };

  if (listing === "L" && ["PTC", "FTC", "OPC", "GAT", "ULT"].includes(type)) {
    base.warnings.push(`Marked listed, but ${type} is a private company type`);
  }
  return {
    ...base, valid: true, errors,
    details: { listing: listing === "L" ? "Listed" : "Unlisted", state: STATES[state], year, type: TYPES[type] },
  };
}

export function checkNumber(input: string): Result {
  const value = input.trim().toUpperCase();
  const looksLikeLlp = value.includes("-") || value.length <= 10;
  return looksLikeLlp ? checkLlp(input, value) : checkCin(input, value);
}

export function checkList(text: string): Result[] {
  return text.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean).map(checkNumber);
}
