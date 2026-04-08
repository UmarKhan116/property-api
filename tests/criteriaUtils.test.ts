import { describe, expect, it } from "vitest";
import { isAllNullCriteria } from "../src/utils/criteria.js";

describe("isAllNullCriteria", () => {
  it("returns true when all criteria fields are null", () => {
    expect(
      isAllNullCriteria({
        site_type: null,
        min_area_sqft: null,
        region: null,
        min_price_gbp: null,
        max_price_gbp: null
      })
    ).toBe(true);
  });

  it("returns false when any field is present", () => {
    expect(
      isAllNullCriteria({
        site_type: "brownfield",
        min_area_sqft: null,
        region: null,
        min_price_gbp: null,
        max_price_gbp: null
      })
    ).toBe(false);
  });
});

