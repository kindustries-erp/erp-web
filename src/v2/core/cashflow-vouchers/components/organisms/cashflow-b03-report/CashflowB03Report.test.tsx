import { describe, expect, it, vi } from "vitest";
import type { CashflowB03ReportData as Report } from "../../../domain/types/cashflowB03.types";
import { render, screen } from "@testing-library/react";

import "../../../cashflow-vouchers.locale";
import { CashflowB03Report } from "./CashflowB03Report";
import { formatB03Amount, b03YearOptions } from "./cashflowB03Format";

const months = (v: number) => Array.from({ length: 12 }, () => v);

const renderReport = (report: Report, onYearChange = vi.fn()) =>
  render(
    <CashflowB03Report
      year={2026}
      currentYear={2026}
      onYearChange={onYearChange}
      report={report}
    />,
  );

describe("CashflowB03Report", () => {
  it("định dạng: chi trong ngoặc, 0 để trống; năm gần nhất trước", () => {
    expect(formatB03Amount(-1500)).toMatch(/^\(1.500\)$/);
    expect(formatB03Amount(0)).toBe("");
    expect(b03YearOptions(2026, 3)).toEqual([2026, 2025, 2024]);
  });

  it("hiện chỉ tiêu theo nhãn i18n, mã số và số cả năm", async () => {
    renderReport({
      form: "B03-DNN",
      year: 2026,
      branchId: null,
      rows: [
        {
          code: "01",
          kind: "line",
          label: "x",
          months: months(10),
          total: 120,
        },
        {
          code: "04",
          kind: "line",
          label: "x",
          months: months(-1),
          total: -12,
        },
        {
          code: "UNCLASSIFIED",
          kind: "extra",
          label: "x",
          months: months(0),
          total: 0,
        },
        {
          code: "70",
          kind: "balance",
          label: "x",
          months: months(5),
          total: 5,
        },
      ],
    });
    const interest = await screen.findByTestId("b03-row-04");
    expect(interest.textContent).toContain("Tiền lãi vay đã trả");
    expect(interest.textContent).toContain("(12)");
    expect(screen.getByTestId("b03-row-01").textContent).toContain("120");
    expect(
      screen.getByTestId("b03-row-UNCLASSIFIED").textContent,
    ).not.toContain("UNCLASSIFIED");
    expect(screen.getByText(/B03-DNN/)).toBeTruthy();
    expect(screen.queryByText("Chưa có số liệu cho năm này")).toBeNull();
  });

  it("năm không có phát sinh thì báo trống", async () => {
    renderReport({
      year: 2026,
      branchId: null,
      rows: [
        {
          code: "60",
          kind: "balance",
          label: "x",
          months: months(5),
          total: 5,
        },
      ],
    });
    expect(await screen.findByText("Chưa có số liệu cho năm này")).toBeTruthy();
  });
});

describe("CashflowB03Report trạng thái", () => {
  it("lỗi tải thì báo lỗi, không vẽ bảng", () => {
    render(<CashflowB03Report year={2026} onYearChange={vi.fn()} isError />);
    expect(screen.getByText("Không tải được báo cáo B03")).toBeTruthy();
  });
});
