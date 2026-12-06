import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { V2StandardTableDesktop } from "./V2StandardTable.desktop";
import {
  COLUMNS,
  makeRows,
  mockViewport,
  renderTable,
} from "../mocks/V2StandardTable.fixture";

/** Cột số lượng có summary để chip có chỉ số. */
const columnsWithSummary = COLUMNS.map((column) =>
  column.key === "qty"
    ? { ...column, summary: { variant: "qty" as const } }
    : column,
);

const render = (overrides: Parameters<typeof renderTable>[1] = {}) =>
  renderTable(V2StandardTableDesktop, {
    columns: columnsWithSummary,
    enableRowSelection: true,
    ...overrides,
  });

const chipButton = () =>
  screen.queryByRole("button", { name: "Xem tổng các dòng đã chọn" });

describe("V2StandardTableDesktop selection summary", () => {
  beforeEach(() => mockViewport(false));
  afterEach(() => vi.restoreAllMocks());

  it("không hiện chip khi chưa chọn dòng nào", () => {
    render({ selectedKeys: [] });
    expect(chipButton()).not.toBeInTheDocument();
  });

  it("hiện chip với số dòng và tổng chỉ số của các dòng đã chọn", () => {
    render({ items: makeRows(20), selectedKeys: ["r1", "r2"] });
    // r1 qty 10 + r2 qty 20 = 30
    expect(chipButton()).toHaveTextContent("Đã chọn 2");
    expect(chipButton()).toHaveTextContent("Số lượng: 30");
  });

  it("bấm chip mở popover liệt kê các chỉ số", () => {
    render({ items: makeRows(20), selectedKeys: ["r1", "r2"] });
    fireEvent.click(chipButton()!);
    expect(screen.getByText("Tổng 2 dòng đã chọn")).toBeInTheDocument();
  });

  it("selectionSummary=false tắt chip", () => {
    render({
      items: makeRows(20),
      selectedKeys: ["r1"],
      selectionSummary: false,
    });
    expect(chipButton()).not.toBeInTheDocument();
  });

  it("không hiện chip khi bảng không có cột summary", () => {
    render({
      columns: COLUMNS,
      items: makeRows(20),
      selectedKeys: ["r1"],
    });
    expect(chipButton()).not.toBeInTheDocument();
  });
});
