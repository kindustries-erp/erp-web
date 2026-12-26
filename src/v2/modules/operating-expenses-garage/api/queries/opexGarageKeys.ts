import { createOperatingExpenseKeys } from "@/v2/core/operating-expenses";

export const opexGarageKeys = createOperatingExpenseKeys([
  "v2",
  "operating-expenses-garage",
]);

export const opexGarageBranchesKey = [
  "v2",
  "operating-expenses-garage",
  "branches",
] as const;

export const opexGarageDepreciationKey = (year: number) =>
  ["v2", "operating-expenses-garage", "depreciation", year] as const;
