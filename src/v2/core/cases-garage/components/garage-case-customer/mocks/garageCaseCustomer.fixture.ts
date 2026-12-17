/** Dữ liệu mẫu cho test và story; không import từ code chạy thật. */
import type { GarageCaseCustomerCasesResponse } from "../../../cases";

export const customerExtraData = (
  customer: Partial<
    GarageCaseCustomerCasesResponse["extraData"]["customer"]
  > = {},
  debt: Partial<GarageCaseCustomerCasesResponse["extraData"]["debt"]> = {},
): GarageCaseCustomerCasesResponse["extraData"] => ({
  customer: {
    accountKey: "MAIN",
    code: "KH001",
    name: "Công ty A",
    caseCount: 12,
    ...customer,
  },
  debt: {
    caseCount: 9,
    totalReceivable: 20_000_000,
    collected: 15_000_000,
    outstanding: 5_000_000,
    maxAgeDays: 95,
    recoveryRate: 75,
    aging: {
      days0To30: 2_000_000,
      days31To60: 0,
      days61To90: 0,
      daysOver90: 3_000_000,
      unknownAge: 0,
    },
    ...debt,
  },
});
