import { describe, expect, it } from "vitest";
import { V2_BRANCH_SCOPED_PAGES } from "./v2BranchScopedPages.config";

describe("V2_BRANCH_SCOPED_PAGES", () => {
  it("gồm mười trang dùng chung bảng, Nhân sự tự hiện nhãn chi nhánh", () => {
    expect(Object.keys(V2_BRANCH_SCOPED_PAGES).sort()).toEqual([
      "attendance-management",
      "cashflow-management",
      "employees-management",
      "financial-statements-finance",
      "fixed-assets-finance",
      "invoice-debts-finance",
      "invoices-finance",
      "journal-entries-finance",
      "payroll-finance",
      "procurement-orders-erp",
      "social-insurance-finance",
    ]);
    expect(V2_BRANCH_SCOPED_PAGES["employees-management"].banner).toBe(false);
  });
});
