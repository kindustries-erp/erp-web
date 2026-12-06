import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { V2StandardTableMobile } from "./V2StandardTable.mobile";
import {
  COLUMNS,
  makeRows,
  mockViewport,
  renderTable,
} from "../mocks/V2StandardTable.fixture";

const columnsWithSummary = COLUMNS.map((column) =>
  column.key === "qty"
    ? { ...column, summary: { variant: "qty" as const } }
    : column,
);

const render = (overrides: Parameters<typeof renderTable>[1] = {}) =>
  renderTable(V2StandardTableMobile, {
    columns: columnsWithSummary,
    enableRowSelection: true,
    ...overrides,
  });

const chipButton = () =>
  screen.queryByRole("button", { name: "Xem tổng các dòng đã chọn" });

describe("V2StandardTableMobile selection summary", () => {
  beforeEach(() => mockViewport(true));
  afterEach(() => vi.restoreAllMocks());

  it("không hiện chip khi chưa chọn dòng", () => {
    render({ selectedKeys: [] });
    expect(chipButton()).not.toBeInTheDocument();
  });

  it("hiện chip với số dòng và tổng chỉ số, bấm mở popover", () => {
    render({ items: makeRows(20), selectedKeys: ["r1", "r2"] });
    expect(chipButton()).toHaveTextContent("Đã chọn 2");
    expect(chipButton()).toHaveTextContent("Số lượng: 30");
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
});
