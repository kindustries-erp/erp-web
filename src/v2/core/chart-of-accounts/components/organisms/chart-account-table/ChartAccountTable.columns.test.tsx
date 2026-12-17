import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { buildChartAccountsColumns } from "./ChartAccountTable.columns";
import { chartAccountsViewVisibility } from "./ChartAccountTable.views";

const t = (_key: string, fallback?: string) => fallback ?? _key;
const columns = buildChartAccountsColumns(t, vi.fn());
const row = {
  id: "a1",
  accountCode: "6421",
  accountName: "Chi phí nhân viên",
  accountType: "EXPENSE",
  parent: { id: "p", code: "642", name: "Chi phí quản lý" },
  isActive: false,
};
const cell = (key: string) =>
  columns.find((column) => column.key === key)!.cell(row, 0);

describe("buildChartAccountsColumns", () => {
  it("hiện tài khoản mẹ dạng mã — tên và trạng thái ngừng dùng", () => {
    render(
      <>
        {cell("parentAccount")}
        {cell("isActive")}
      </>,
    );
    expect(screen.getByText("642 — Chi phí quản lý")).toBeInTheDocument();
    expect(screen.getByText("Ngừng dùng")).toBeInTheDocument();
  });

  it("view hệ thống khai đủ mọi cột", () => {
    expect(Object.keys(chartAccountsViewVisibility.all)).toEqual(
      columns.map((column) => column.key),
    );
  });
});
