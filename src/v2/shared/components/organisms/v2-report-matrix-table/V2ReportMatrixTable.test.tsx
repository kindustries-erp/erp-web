import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { V2ReportMatrixTable } from "./V2ReportMatrixTable";
import type { V2ReportMatrixRow } from "./V2ReportMatrixTable.type";

const rows: V2ReportMatrixRow[] = [
  {
    key: "01",
    code: "01",
    label: "Doanh thu",
    values: [1000, null],
    trailing: 1000,
  },
  {
    key: "20",
    code: "20",
    label: "Lợi nhuận gộp",
    tone: "total",
    level: 1,
    leading: 5,
    values: [-200, 0],
    trailing: -200,
  },
];

const base = {
  rows,
  itemHeader: "Chỉ tiêu",
  codeHeader: "Mã",
  periodHeaders: ["T1", "T2"],
  trailingHeader: "Cả năm",
};

describe("V2ReportMatrixTable", () => {
  it("hiện tiêu đề, nhãn dòng và số định dạng vi-VN", () => {
    render(<V2ReportMatrixTable {...base} />);
    expect(screen.getByText("Chỉ tiêu")).toBeInTheDocument();
    expect(screen.getByText("T2")).toBeInTheDocument();
    const row = screen.getByTestId("report-row-01");
    expect(within(row).getByText("Doanh thu")).toBeInTheDocument();
    expect(within(row).getAllByText("1.000")).toHaveLength(2);
  });

  it("có cột đầu khi truyền leadingHeader, dòng tổng in đậm", () => {
    render(
      <V2ReportMatrixTable
        {...base}
        leadingHeader="Đầu năm"
        rowTestId={(r) => `x-${r.key}`}
      />,
    );
    expect(screen.getByText("Đầu năm")).toBeInTheDocument();
    const total = screen.getByTestId("x-20");
    expect(total.className).toContain("font-semibold");
    expect(within(total).getByText("5")).toBeInTheDocument();
  });

  it("dùng formatValue tùy chỉnh", () => {
    render(
      <V2ReportMatrixTable
        {...base}
        formatValue={(v) => (v == null ? "-" : `#${v}`)}
      />,
    );
    expect(
      within(screen.getByTestId("report-row-01")).getByText("-"),
    ).toBeInTheDocument();
  });
});
