import type { OvertimeExemption } from "../../../domain/payroll.types";

export const EMPLOYEE = ["social", "health", "unemployment"] as const;
export const EMPLOYER = [...EMPLOYEE, "accident", "union"] as const;
export const LIMITS = [
  "socialCap",
  "unemploymentCap",
  "insuranceFloor",
  "unpaidDaysNoInsurance",
] as const;
export const TAXES = [
  "personalDeduction",
  "dependentDeduction",
  "flatTaxThreshold",
] as const;
export const FLAT_RATE = ["flatTaxRate"] as const;
export const OVERTIME = ["weekday", "restDay", "holiday"] as const;
export const EXEMPTIONS: readonly OvertimeExemption[] = [
  "NONE",
  "PREMIUM",
  "ALL",
];
export const PERCENT_DECIMALS = 3;
