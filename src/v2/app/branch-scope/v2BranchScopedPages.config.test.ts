import { describe, expect, it } from "vitest";
import { V2_BRANCH_SCOPED_PAGES } from "./v2BranchScopedPages.config";

describe("V2_BRANCH_SCOPED_PAGES", () => {
  it("gồm sáu trang dùng chung bảng, Nhân sự tự hiện nhãn chi nhánh", () => {
    expect(Object.keys(V2_BRANCH_SCOPED_PAGES).sort()).toEqual([
      "cashflow-management",
      "employees-management",
      "financial-statements-finance",
      "invoice-debts-finance",
      "invoices-finance",
      "journal-entries-finance",
    ]);
    expect(V2_BRANCH_SCOPED_PAGES["employees-management"].banner).toBe(false);
  });
});
