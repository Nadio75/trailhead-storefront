
import { describe, expect, it } from "vitest";

import { formatSpecifications, formatWeight } from "./format-specifications";

describe("formatWeight", () => {
  it("formats grams correctly", () => {
    expect(formatWeight({ value: 420, unit: "GRAMS" })).toBe("420 g");
  });

  it("formats kilograms correctly", () => {
    expect(formatWeight({ value: 1.6, unit: "KILOGRAMS" })).toBe("1,6 kg");
  });

  it("returns null for missing weight", () => {
    expect(formatWeight(null)).toBeNull();
  });

  it("returns null for malformed weight", () => {
    expect(formatWeight({ value: "420", unit: "GRAMS" })).toBeNull();
  });

  it("returns null for unsupported units", () => {
    expect(formatWeight({ value: 420, unit: "POUNDS" })).toBeNull();
  });
});

describe("formatSpecifications", () => {
  it("formats all three specifications", () => {
    expect(
      formatSpecifications({
        weight: { value: 420, unit: "GRAMS" },
        waterproofRating: "Waterproof 10 000 mm",
        materials: ["Polyester", "Nylon"],
      }),
    ).toEqual([
      { key: "weight", label: "Weight", value: "420 g" },
      {
        key: "waterproofRating",
        label: "Waterproof rating",
        value: "Waterproof 10 000 mm",
      },
      {
        key: "materials",
        label: "Materials",
        value: ["Polyester", "Nylon"],
      },
    ]);
  });

  it("omits missing specifications", () => {
    expect(
      formatSpecifications({
        weight: null,
        waterproofRating: "Water-resistant",
        materials: null,
      }),
    ).toEqual([
      {
        key: "waterproofRating",
        label: "Waterproof rating",
        value: "Water-resistant",
      },
    ]);
  });

  it("omits empty and invalid materials", () => {
    expect(
      formatSpecifications({
        materials: ["Polyester", "", null, " Nylon "],
      }),
    ).toEqual([
      {
        key: "materials",
        label: "Materials",
        value: ["Polyester", "Nylon"],
      },
    ]);
  });

  it("returns an empty array when all specifications are missing", () => {
    expect(
      formatSpecifications({
        weight: null,
        waterproofRating: "",
        materials: [],
      }),
    ).toEqual([]);
  });

  it("omits malformed weight and rating values", () => {
    expect(
      formatSpecifications({
        weight: { value: "invalid", unit: "GRAMS" },
        waterproofRating: 10000,
        materials: null,
      }),
    ).toEqual([]);
  });
});

describe("Shopify JSON metafield values", () => {
  it("formats JSON-encoded weight values", () => {
    expect(formatWeight('{"value":420,"unit":"GRAMS"}')).toBe("420 g");
  });

  it("formats JSON-encoded kilogram values", () => {
    expect(formatWeight('{"value":1.6,"unit":"KILOGRAMS"}')).toBe("1,6 kg");
  });

  it("formats JSON-encoded materials lists", () => {
    expect(
      formatSpecifications({
        materials: '["Polyester","Nylon"]',
      }),
    ).toEqual([
      {
        key: "materials",
        label: "Materials",
        value: ["Polyester", "Nylon"],
      },
    ]);
  });

  it("omits malformed JSON metafield values", () => {
    expect(
      formatSpecifications({
        weight: '{"value":',
        materials: 'not-json',
      }),
    ).toEqual([]);
  });
});
