import type { OpexAutoCostKind } from "../opexGarageAutoCostApi";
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

export const opexGarageAutoCostKey = (kind: OpexAutoCostKind, year: number) =>
  ["v2", "operating-expenses-garage", kind, year] as const;
