export type DiscountStatus = "checking" | "applied" | "not-applicable";

export function getDiscountStatus(
  code: string,
  applicableCodes: Array<{ code: string; applicable: boolean }>,
  pendingCodes: Set<string>,
): DiscountStatus {
  const normalizedCode = code.trim().toLowerCase();

  if (!normalizedCode) return "not-applicable";

  if (
    [...pendingCodes].some(
      (pendingCode) => pendingCode.trim().toLowerCase() === normalizedCode,
    )
  ) {
    return "checking";
  }

  const result = applicableCodes.find(
    (item) => item.code.trim().toLowerCase() === normalizedCode,
  );

  return result?.applicable === true ? "applied" : "not-applicable";
}
