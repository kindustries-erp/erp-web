import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const api = vi.hoisted(() => ({ trialBalance: vi.fn(), report: vi.fn() }));
vi.mock("@/v2/core/financial-statements/api/financialStatementsApi", () => ({
  financialStatementsApi: api,
}));

import "../../../financialStatements.locale";
import { TrialBalancePanel } from "../trial-balance-panel";
import { StatementReportPanel } from "./StatementReportPanel";

const zero = Array.from({ length: 12 }, () => 0);
const filter = {
  year: 2026,
  month: 0,
  book: "FINANCIAL" as const,
  includePending: false,
};
const wrap = (ui: React.ReactNode) =>
  render(
    <QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>,
  );

describe("FinancialStatements panels", () => {
  it("cân đối phát sinh: gọi theo kỳ cả năm, báo KHÔNG cân", async () => {
    api.trialBalance.mockResolvedValue({
      dateFrom: "2026-01-01",
      dateTo: "2026-12-31",
      balanced: false,
      notes: ["SOURCE_POSTED"],
      totals: {
        openingDebit: 0,
        openingCredit: 0,
        debit: 1,
        credit: 0,
        closingDebit: 1,
        closingCredit: 0,
      },
      lines: [],
    });
    wrap(<TrialBalancePanel filter={filter} onFilterChange={vi.fn()} />);
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.queryByText("Cân")).toBeNull();
    expect(screen.queryByText(/Số liệu lấy từ bút toán/)).toBeNull();
    fireEvent.focus(screen.getByTestId("statement-notes"));
    expect((await screen.findByRole("tooltip")).textContent).toContain(
      "Số liệu lấy từ bút toán V2 đã ghi sổ.",
    );
    expect(api.trialBalance).toHaveBeenCalledWith(
      { book: "FINANCIAL", includePending: false },
      "2026-01-01",
      "2026-12-31",
    );
  });

  it("B01 cân: chỉ hiện nhãn Cân, không có dòng chữ phía trên bảng", async () => {
    api.report.mockResolvedValue({
      form: "B01-DNN",
      regime: "TT133",
      year: 2026,
      notes: [],
      rows: [
        {
          code: "110",
          label: "Tiền",
          kind: "line",
          months: zero,
          total: 5,
          opening: 0,
        },
      ],
    });
    wrap(
      <StatementReportPanel
        form="b01"
        filter={filter}
        onFilterChange={vi.fn()}
      />,
    );
    expect(await screen.findByText("Cân")).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByText(/tổng Nợ = tổng Có/)).toBeNull();
  });

  it("B01: hiện tên mẫu, cảnh báo khi dòng DIFF khác 0; bật chờ duyệt đổi bộ lọc", async () => {
    api.report.mockResolvedValue({
      form: "B01-DNN",
      regime: "TT133",
      year: 2026,
      notes: [],
      rows: [
        {
          code: "110",
          label: "Tiền",
          kind: "line",
          months: zero,
          total: 5,
          opening: 0,
        },
        {
          code: "DIFF",
          label: "Chênh lệch",
          kind: "extra",
          months: zero.map((_, i) => (i === 11 ? 5 : 0)),
          total: 5,
          opening: 0,
        },
      ],
    });
    const onFilterChange = vi.fn();
    wrap(
      <StatementReportPanel
        form="b01"
        filter={filter}
        onFilterChange={onFilterChange}
      />,
    );
    expect(await screen.findByText("B01-DNN")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("Tổng tài sản");
    expect(api.report).toHaveBeenCalledWith(
      "b01",
      { book: "FINANCIAL", includePending: false },
      2026,
      undefined,
    );
    fireEvent.click(screen.getByRole("switch"));
    expect(onFilterChange).toHaveBeenCalledWith(
      expect.objectContaining({ includePending: true }),
    );
  });
});
