import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useV2LocaleStore } from "@/v2/shared/stores/useV2LocaleStore";
import {
  ColumnValueType,
  NumberFilterOperator,
  TableSortState,
  TextFilterOperator,
} from "@/v2/shared/types/v2-table";
import { V2ColumnFilterCompactPanel } from "./V2ColumnHeaderFilter.compact";
import { READY } from "./V2ColumnHeaderFilter.fixture";
import type { V2ColumnFilterCompactPanelProps } from "./V2ColumnHeaderFilter.type";

const renderPanel = (
  overrides: Partial<V2ColumnFilterCompactPanelProps> = {},
) => {
  const props: V2ColumnFilterCompactPanelProps = {
    columnKey: "code",
    label: "Mã phiếu",
    valueType: ColumnValueType.TEXT,
    sort: TableSortState.NONE,
    onSortChange: vi.fn(),
    selected: [],
    onSelectedChange: vi.fn(),
    search: "",
    onSearchChange: vi.fn(),
    onOperatorChange: vi.fn(),
    onDateRangeChange: vi.fn(),
    onClear: vi.fn(),
    optionsState: READY,
    ...overrides,
  };
  render(<V2ColumnFilterCompactPanel {...props} />);
  return props;
};

const more = (name: string) => screen.getByRole("button", { name });

describe("V2ColumnFilterCompactPanel", () => {
  beforeEach(() => useV2LocaleStore.setState({ locale: "vi" }));

  it("cột chữ: danh sách giá trị hiện sẵn, tick là ghi ngay; toán tử gập lại", () => {
    const props = renderPanel();
    fireEvent.click(screen.getByText("Option A"));
    expect(props.onSelectedChange).toHaveBeenCalledWith(["a"]);
    expect(more("Điều kiện khác")).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByLabelText("Giá trị")).toBeNull();
    fireEvent.click(more("Điều kiện khác"));
    fireEvent.change(screen.getByLabelText("Giá trị"), {
      target: { value: "HD" },
    });
    expect(props.onOperatorChange).toHaveBeenCalled();
  });

  it("cột ngày chỉ chọn theo tháng: có lưới tháng, không có ô từ ngày", () => {
    const props = renderPanel({
      valueType: ColumnValueType.DATE,
      monthOnly: true,
      dateRange: { from: "2026-12-01", to: "2026-12-31" },
    });
    expect(screen.queryByText("Từ ngày")).toBeNull();
    fireEvent.click(more("Tháng 2"));
    expect(props.onDateRangeChange).toHaveBeenCalledWith({
      from: "2026-02-01",
      to: "2026-02-28",
    });
  });

  it("cột chữ đang có toán tử thì phần gập tự mở", () => {
    renderPanel({
      operator: { operator: TextFilterOperator.CONTAINS, value: "HD" },
    });
    expect(screen.getByLabelText("Giá trị")).toHaveValue("HD");
  });

  it("cột số: ô so sánh lên trước, danh sách giá trị gập lại", () => {
    renderPanel({ valueType: ColumnValueType.NUMBER });
    expect(screen.getByLabelText("Giá trị")).toBeInTheDocument();
    expect(screen.queryByText("Option A")).toBeNull();
    fireEvent.click(more("Chọn từ danh sách"));
    expect(screen.getByText("Option A")).toBeInTheDocument();
  });

  it("cột số đang chọn giá trị thì danh sách tự mở", () => {
    renderPanel({
      valueType: ColumnValueType.NUMBER,
      selected: ["a"],
      operator: { operator: NumberFilterOperator.BETWEEN, value: "1" },
    });
    expect(screen.getByText("Option A")).toBeInTheDocument();
  });

  it("cột trạng thái không có phần điều kiện khác", () => {
    renderPanel({ valueType: ColumnValueType.STATUS });
    expect(screen.queryByRole("button", { name: "Điều kiện khác" })).toBeNull();
  });

  it("sắp xếp chỉ hiện khi showSort", () => {
    renderPanel();
    expect(
      screen.queryByRole("button", { name: "Sắp xếp tăng dần" }),
    ).toBeNull();
  });

  it("showSort: bấm sắp xếp gọi onSortChange", () => {
    const props = renderPanel({
      showSort: true,
      valueType: ColumnValueType.DATE,
    });
    fireEvent.click(screen.getByRole("button", { name: "Sắp xếp tăng dần" }));
    expect(props.onSortChange).toHaveBeenCalledWith(TableSortState.ASC);
  });
});
