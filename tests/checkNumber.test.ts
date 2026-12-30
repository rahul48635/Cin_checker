import { describe, expect, it } from "vitest";
import { checkList, checkNumber } from "../lib/checkNumber";

describe("valid company numbers", () => {
  it.each([
    ["L17110MH1973PLC019786", "Listed", "Maharashtra", "1973", "Public limited company"],
    ["U72900KA2015PTC082988", "Unlisted", "Karnataka", "2015", "Private limited company"],
    ["U74999DL2018OPC123456", "Unlisted", "Delhi", "2018", "One person company"],
    ["U40100TG2014SGC012345", "Unlisted", "Telangana", "2014", "State government company"],
    ["L11100DL1960GOI003217", "Listed", "Delhi", "1960", "Government of India company"],
  ])("%s", (input, listing, state, year, type) => {
    const r = checkNumber(input);
    expect(r).toMatchObject({ valid: true, kind: "Company", errors: [], warnings: [] });
    expect(r.details).toEqual({ listing, state, year, type });
  });
});

describe("invalid company numbers say what is wrong", () => {
  it.each([
    ["L17110MH1973PLC01978", "this has 20"],
    ["L17110MH1973PLC0197867", "this has 22"],
    ["X17110MH1973PLC019786", "must be L or U"],
    ["L17A10MH1973PLC019786", "industry code"],
    ["L17110ZZ1973PLC019786", "not a state code"],
    ["L17110MH19O3PLC019786", "year) must be digits"],
    ["L17110MH2099PLC019786", "not a possible year"],
    ["L17110MH1700PLC019786", "not a possible year"],
    ["L17110MH1973ABC019786", "not a company type"],
    ["L17110MH1973PLC01978O", "registration number"],
  ])("%s", (input, message) => {
    const r = checkNumber(input);
    expect(r.valid).toBe(false);
    expect(r.errors).toHaveLength(1);
    expect(r.errors[0]).toContain(message);
    expect(r.details).toBeUndefined();
  });

  it("reports every problem, not only the first", () => {
    expect(checkNumber("X17110ZZ2099ABC019786").errors).toHaveLength(4);
  });

  it("warns when a listed number has a private company type", () => {
    const r = checkNumber("L72900KA2015PTC082988");
    expect(r.valid).toBe(true);
    expect(r.warnings).toHaveLength(1);
  });
});

describe("LLP numbers", () => {
  it("accepts a correct one", () => {
    const r = checkNumber("AAA-1234");
    expect(r).toMatchObject({ valid: true, kind: "LLP" });
    expect(r.details?.listing).toBe("Unlisted");
  });

  it.each([
    ["AAA1234", "Missing the hyphen"],
    ["AA-1234", "has 8 characters"],
    ["AAA-12345", "has 8 characters"],
    ["A1A-1234", "must be letters"],
    ["AAA-12O4", "must be digits"],
    ["AAA–1234", "must be a hyphen"],
  ])("%s", (input, message) => {
    const r = checkNumber(input);
    expect(r).toMatchObject({ valid: false, kind: "LLP" });
    expect(r.errors.join(" ")).toContain(message);
  });
});

describe("messy input", () => {
  it("accepts lowercase and surrounding spaces", () => {
    expect(checkNumber("  l17110mh1973plc019786 ").valid).toBe(true);
    expect(checkNumber("aaa-1234").valid).toBe(true);
  });

  it("returns nothing for empty input", () => {
    expect(checkList("")).toEqual([]);
    expect(checkList("  \n\n , ; \r\n")).toEqual([]);
  });

  it("splits on new lines, Windows line endings, commas and semicolons", () => {
    expect(checkList("AAA-1234\r\nAAB-1234,AAC-1234; AAD-1234\n\n")).toHaveLength(4);
  });

  it("keeps duplicates", () => {
    expect(checkList("AAA-1234\nAAA-1234")).toHaveLength(2);
  });

  it("handles a very long list", () => {
    const results = checkList("L17110MH1973PLC019786\n".repeat(5000));
    expect(results).toHaveLength(5000);
    expect(results.every((r) => r.valid)).toBe(true);
  });

  it("still treats a company number with a stray hyphen as a company", () => {
    const r = checkNumber("L17110-MH1973PLC019786");
    expect(r.kind).toBe("Company");
    expect(r.valid).toBe(false);
  });
});
