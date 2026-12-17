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
