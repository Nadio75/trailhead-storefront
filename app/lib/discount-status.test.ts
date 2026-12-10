import { describe, expect, it } from "vitest";

import { getDiscountStatus } from "./discount-status";

describe("getDiscountStatus", () => {
  it("returns applied when Shopify confirms the code", () => {
    expect(
      getDiscountStatus(
        "CLUB10",
        [{ code: "CLUB10", applicable: true }],
        new Set(),
      ),
    ).toBe("applied");
  });

  it("returns not-applicable when Shopify rejects the code", () => {
    expect(
      getDiscountStatus(
        "CLUB10",
        [{ code: "CLUB10", applicable: false }],
        new Set(),
      ),
    ).toBe("not-applicable");
  });

  it("returns checking while the code is pending", () => {
    expect(
      getDiscountStatus("CLUB10", [], new Set(["CLUB10"])),
    ).toBe("checking");
  });

  it("checks codes without case sensitivity", () => {
    expect(
      getDiscountStatus(
        "club10",
        [{ code: "CLUB10", applicable: true }],
        new Set(),
      ),
    ).toBe("applied");
  });

  it("prioritises pending status over an old Shopify result", () => {
    expect(
      getDiscountStatus(
        "CLUB10",
        [{ code: "CLUB10", applicable: true }],
        new Set(["club10"]),
      ),
    ).toBe("checking");
  });

  it("returns not-applicable when no Shopify result exists", () => {
    expect(getDiscountStatus("CLUB10", [], new Set())).toBe("not-applicable");
  });

  it("returns not-applicable for an empty code", () => {
    expect(getDiscountStatus(" ", [], new Set())).toBe("not-applicable");
  });
});
