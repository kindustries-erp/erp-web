import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "../../../financialStatements.locale";
import { StatementMonthTable } from "./StatementMonthTable";

const months = (v: number) => Array.from({ length: 12 }, () => v);

describe("StatementMonthTable", () => {
  it("B02: cột Cả năm, mã chỉ tiêu số; dòng phụ không hiện mã", () => {
    render(
      <StatementMonthTable
        rows={[
          {
            code: "01",
            label: "Doanh thu",
            kind: "line",
            months: months(10),
            total: 120,
          },
          {
            code: "UNMAPPED",
            label: "Chưa phân loại",
            kind: "extra",
            months: months(0),
            total: 0,
          },
        ]}
      />,
    );
    expect(screen.getByText("Cả năm")).toBeTruthy();
    expect(screen.queryByText("Đầu năm")).toBeNull();
    expect(screen.getByTestId("statement-row-01").textContent).toContain("120");
    expect(
      screen.getByTestId("statement-row-UNMAPPED").textContent,
    ).not.toContain("UNMAPPED");
  });

  it("B01: thêm cột Đầu năm và cột Cuối năm", () => {
    render(
      <StatementMonthTable
        balanceSheet
        rows={[
          {
            code: "270",
            label: "Tổng tài sản",
            kind: "total",
            months: months(9),
            total: 9,
            opening: 7,
          },
        ]}
      />,
    );
    expect(screen.getByText("Đầu năm")).toBeTruthy();
    expect(screen.getByText("Cuối năm")).toBeTruthy();
    expect(screen.getByTestId("statement-row-270").textContent).toContain("7");
  });
});
