import { describe, expect, it } from "vitest";
import { CriteriaSchema } from "../src/schemas/criteria.schema.js";
import { SearchRequestSchema } from "../src/schemas/search.schema.js";

describe("CriteriaSchema", () => {
  it("accepts valid nullable criteria", () => {
    const v = CriteriaSchema.parse({
      site_type: null,
      min_area_sqft: null,
      region: null,
      min_price_gbp: null,
      max_price_gbp: null
    });
    expect(v).toEqual({
      site_type: null,
      min_area_sqft: null,
      region: null,
      min_price_gbp: null,
      max_price_gbp: null
    });
  });

  it("rejects negative or non-integer area/price", () => {
    expect(() =>
      CriteriaSchema.parse({
        site_type: "brownfield",
        min_area_sqft: -1,
        region: "Midlands",
        min_price_gbp: null,
        max_price_gbp: 2000000
      })
    ).toThrow();

    expect(() =>
      CriteriaSchema.parse({
        site_type: "brownfield",
        min_area_sqft: 50000.5,
        region: "Midlands",
        min_price_gbp: null,
        max_price_gbp: 2000000
      })
    ).toThrow();
  });
});

describe("SearchRequestSchema", () => {
  it("trims and validates query length", () => {
    const parsed = SearchRequestSchema.parse({ query: "  test query  " });
    expect(parsed.query).toBe("test query");

    expect(() => SearchRequestSchema.parse({ query: "" })).toThrow();
    expect(() => SearchRequestSchema.parse({ query: "a".repeat(501) })).toThrow();
  });
});

