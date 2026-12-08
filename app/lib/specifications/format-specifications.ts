export type WeightValue = {
  value: number;
  unit: string;
};

export type ProductSpecificationsInput = {
  weight?: unknown;
  waterproofRating?: unknown;
  materials?: unknown;
};

export type ProductSpecification = {
  key: "weight" | "waterproofRating" | "materials";
  label: string;
  value: string | string[];
};

function parseJsonValue(value: unknown): unknown {
  if (typeof value !== "string") return value;

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export function formatWeight(weight: unknown): string | null {
  const parsed = parseJsonValue(weight);

  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !("value" in parsed) ||
    !("unit" in parsed)
  ) {
    return null;
  }

  const candidate = parsed as WeightValue;

  if (
    typeof candidate.value !== "number" ||
    !Number.isFinite(candidate.value) ||
    candidate.value <= 0 ||
    typeof candidate.unit !== "string"
  ) {
    return null;
  }

  const unit = candidate.unit.toUpperCase();

  if (unit === "GRAMS") {
    return `${candidate.value.toLocaleString("en-ZA")} g`;
  }

  if (unit === "KILOGRAMS") {
    return `${candidate.value.toLocaleString("en-ZA")} kg`;
  }

  return null;
}

function formatRating(rating: unknown): string | null {
  if (typeof rating !== "string") return null;

  const value = rating.trim();
  return value.length > 0 ? value : null;
}

function formatMaterials(materials: unknown): string[] | null {
  const parsed = parseJsonValue(materials);

  if (!Array.isArray(parsed)) return null;

  const values = parsed
    .filter(
      (material): material is string =>
        typeof material === "string" && material.trim().length > 0,
    )
    .map((material) => material.trim());

  return values.length > 0 ? values : null;
}

export function formatSpecifications(
  input: ProductSpecificationsInput,
): ProductSpecification[] {
  const specifications: ProductSpecification[] = [];

  const weight = formatWeight(input.weight);
  if (weight) {
    specifications.push({
      key: "weight",
      label: "Weight",
      value: weight,
    });
  }

  const waterproofRating = formatRating(input.waterproofRating);
  if (waterproofRating) {
    specifications.push({
      key: "waterproofRating",
      label: "Waterproof rating",
      value: waterproofRating,
    });
  }

  const materials = formatMaterials(input.materials);
  if (materials) {
    specifications.push({
      key: "materials",
      label: "Materials",
      value: materials,
    });
  }

  return specifications;
}
