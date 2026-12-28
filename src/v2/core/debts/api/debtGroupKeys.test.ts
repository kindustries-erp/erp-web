import { describe, expect, it } from "vitest";
import { createDebtGroupKeys } from "./debtGroupKeys";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";

const query: V2TableQuery = {
  page: 1,
  pageSize: 50,
  sorts: [],
  columnFilters: {},
  columnSearch: {},
  columnOperators: {},
  dateRanges: {},
};

describe("createDebtGroupKeys", () => {
  const keys = createDebtGroupKeys(["v2", "debts-garage"]);

  it("mọi khóa bắt đầu bằng base để invalidate một lần", () => {
    const filter = { groupBy: "vehicle" as const };
    for (const key of [
      keys.list("RECEIVABLE", query, filter),
      keys.cases("PAYABLE", "30A1", query, filter),
      keys.analytics("vehicle"),
      keys.horizonCases("overdue31To60", query, "customer"),
      keys.excessCases("over-paid", query),
    ]) {
      expect(key.slice(0, 2)).toEqual(["v2", "debts-garage"]);
    }
  });

  it("phải thu và phải trả không chung cache", () => {
    const filter = { groupBy: "vehicle" as const };
    expect(keys.list("RECEIVABLE", query, filter)).not.toEqual(
      keys.list("PAYABLE", query, filter),
    );
    expect(keys.analytics("vehicle")).not.toEqual(keys.analytics("party"));
  });
});
