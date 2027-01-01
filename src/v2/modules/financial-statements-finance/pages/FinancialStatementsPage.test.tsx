import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({
  effectivePermissions: [] as { collection: string; actions: string[] }[],
}));
vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (select: (s: unknown) => unknown) => select(auth),
}));
vi.mock("@/v2/core/financial-statements", async () => {
  await import("@/v2/core/financial-statements/financialStatements.locale");
  return {
    TrialBalancePanel: () => <div>panel-trial-balance</div>,
    StatementReportPanel: ({ form }: { form: string }) => (
      <div>{`panel-${form}`}</div>
    ),
    CashflowStatementPanel: () => <div>panel-b03</div>,
  };
});

import { FinancialStatementsPage } from "./FinancialStatementsPage";

const LEDGER = ["Cân đối phát sinh", "Kết quả kinh doanh", "Cân đối kế toán"];
const B03 = "Lưu chuyển tiền tệ";
const open = (...collections: string[]) => {
  auth.effectivePermissions = collections.map((collection) => ({
    collection,
    actions: ["read"],
  }));
  render(<FinancialStatementsPage />);
};

describe("FinancialStatementsPage theo quyền", () => {
  beforeEach(() => window.history.replaceState(null, "", "/"));

  it("có cả nhật ký và sao kê: đủ bốn tab đúng thứ tự, mở vào Kết quả kinh doanh", () => {
    open("journal_entries", "bank_statements");
    expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual([
      "Kết quả kinh doanh",
      B03,
      "Cân đối kế toán",
      "Cân đối phát sinh",
    ]);
    expect(screen.getByText("panel-b02")).toBeInTheDocument();
    expect(screen.queryByText("panel-trial-balance")).toBeNull();
  });

  it("chỉ có nhật ký: không có B03", () => {
    open("journal_entries");
    expect(screen.getAllByText(LEDGER[2]).length).toBeGreaterThan(0);
    expect(screen.queryByText(B03)).toBeNull();
  });

  it.each(["bank_statements", "cash_statements"])(
    "chỉ có %s: chỉ thấy B03, không mở báo cáo từ bút toán",
    (collection) => {
      open(collection);
      expect(screen.getByText("panel-b03")).toBeInTheDocument();
      for (const label of LEDGER) expect(screen.queryByText(label)).toBeNull();
    },
  );

  it("không có quyền nào thì chặn trang", () => {
    open("invoices");
    expect(screen.queryByText(/^panel-/)).toBeNull();
  });
});
