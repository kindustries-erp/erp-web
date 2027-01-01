import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  materializePivots,
  PivotRangeError,
  SpreadsheetPivotZone as Zone,
  type SpreadsheetPivot,
} from "../../../model";
import {
  LABELS,
  pivotOf,
  pivotSheet,
  ROWS,
  sheetOf,
} from "../../../engine/pivot/pivot.fixtures";
import type { SpreadsheetPivotRangeOps } from "../../../hooks/useSpreadsheetPivotRange";
import "../../../spreadsheet.locale";
import { addField, filterOptions, moveField } from "./pivotPanel.helper";
import { SpreadsheetPivotPanel } from "./SpreadsheetPivotPanel";
import { SpreadsheetPivotRangePicker } from "./SpreadsheetPivotRangePicker";
import { SpreadsheetPivotRemoveConfirm } from "./SpreadsheetPivotRemoveConfirm";

const resultOf = (config: SpreadsheetPivot, rows = ROWS) =>
  materializePivots([sheetOf("Data", rows), pivotSheet(config)], LABELS).pivots
    .Pivot;

const range = {
  text: "'Dữ liệu'!A1:E8",
  issue: null,
  dropped: [] as string[],
  submit: vi.fn(),
  startPick: vi.fn(),
};
const setup = (
  config = pivotOf(),
  rows = ROWS,
  rangePatch: Partial<SpreadsheetPivotRangeOps> = {},
) => {
  const props = { onChange: vi.fn(), onHide: vi.fn(), onDetach: vi.fn() };
  render(
    <SpreadsheetPivotPanel
      config={config}
      result={resultOf(config, rows)}
      range={{ ...range, ...rangePatch }}
      {...props}
    />,
  );
  return props;
};
const zone = (name: Zone) =>
  within(document.querySelector<HTMLElement>(`[data-pivot-zone="${name}"]`)!);

describe("SpreadsheetPivotPanel", () => {
  it("hiện nguồn, các ô và cột đã chọn", () => {
    setup();
    expect(screen.getByLabelText("Vùng dữ liệu")).toHaveValue(range.text);
    expect(screen.getByText("7 dòng")).toBeInTheDocument();
    expect(zone(Zone.ROWS).getByText("Đối tượng")).toBeInTheDocument();
    expect(
      zone(Zone.COLS).getByRole("combobox", { name: "Nhóm ngày của Ngày" }),
    ).toHaveTextContent("Tháng");
    expect(zone(Zone.VALUES).getByText("Tổng")).toBeInTheDocument();
  });

  it("bỏ cột, thêm cột vào Hàng", () => {
    const { onChange } = setup();
    fireEvent.click(
      zone(Zone.ROWS).getByRole("button", { name: "Bỏ Đối tượng" }),
    );
    expect(onChange).toHaveBeenLastCalledWith({ rows: [] });
    fireEvent.click(
      zone(Zone.ROWS).getByRole("combobox", { name: "Thêm cột vào Hàng" }),
    );
    expect(screen.queryByRole("option", { name: "Đối tượng" })).toBeNull();
    fireEvent.click(screen.getByRole("option", { name: "Hạng mục" }));
    expect(onChange).toHaveBeenLastCalledWith({
      rows: [
        { col: 1, title: "Đối tượng" },
        { col: 3, title: "Hạng mục" },
      ],
    });
  });

  it("bộ lọc: bỏ tích một giá trị, bỏ tất cả", () => {
    const { onChange } = setup(
      pivotOf({ filters: [{ col: 2, title: "Loại", excluded: [] }] }),
    );
    const list = zone(Zone.FILTERS);
    fireEvent.click(list.getByRole("checkbox", { name: "Thu" }));
    expect(onChange).toHaveBeenLastCalledWith({
      filters: [{ col: 2, title: "Loại", excluded: ["thu"] }],
    });
    fireEvent.click(list.getByRole("checkbox", { name: /Chọn tất cả/ }));
    expect(onChange).toHaveBeenLastCalledWith({
      filters: [{ col: 2, title: "Loại", excluded: ["chi", "thu"] }],
    });
  });

  it("vùng dữ liệu: Enter để đổi, Quét lại, báo lỗi và cột bị bỏ", () => {
    setup(pivotOf(), ROWS, {
      issue: { code: PivotRangeError.SHEET_MISSING, sheetName: "Khác" },
      dropped: ["Ngày"],
    });
    const input = screen.getByLabelText("Vùng dữ liệu");
    fireEvent.change(input, { target: { value: "A1:B4" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(range.submit).toHaveBeenLastCalledWith("A1:B4");
    fireEvent.click(screen.getByRole("button", { name: "Quét lại" }));
    expect(range.startPick).toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("Không có sheet Khác.");
    expect(screen.getByText(/không có cột Ngày/)).toBeInTheDocument();
  });

  it("trình bày: đổi kiểu bảng, tổng phụ; lựa chọn không hợp thì mờ", () => {
    const party = { col: 1, title: "Đối tượng" };
    const { onChange } = setup(
      pivotOf({ rows: [party, { col: 3, title: "Hạng mục" }] }),
    );
    const last = () => onChange.mock.lastCall?.[0].options;
    fireEvent.click(screen.getByRole("combobox", { name: "Tổng phụ" }));
    expect(screen.getByRole("option", { name: "Đầu nhóm" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    fireEvent.click(screen.getByRole("option", { name: "Không hiện" }));
    expect(last().subtotal).toBe(false);
    fireEvent.click(screen.getByRole("combobox", { name: "Kiểu bảng" }));
    fireEvent.click(screen.getByRole("option", { name: "Gọn (Compact)" }));
    expect(last().layout).toBe("compact");
    fireEvent.click(screen.getByRole("checkbox", { name: /Dòng trống/ }));
    expect(last().blankRows).toBe(true);
  });

  it("một cột ở Hàng thì không có nhóm: tổng phụ, lặp nhãn, dòng trống mờ", () => {
    setup();
    expect(screen.getByRole("combobox", { name: "Tổng phụ" })).toBeDisabled();
    expect(screen.getByRole("checkbox", { name: /Lặp lại/ })).toBeDisabled();
  });

  it("tổng cộng, ẩn, chuyển thành bảng thường", () => {
    const { onChange, onHide, onDetach } = setup();
    fireEvent.click(screen.getByRole("combobox", { name: "Tổng cộng" }));
    fireEvent.click(screen.getByRole("option", { name: "Chỉ cột bên phải" }));
    expect(onChange.mock.lastCall?.[0].options).toMatchObject({
      grandTotal: true,
      grandTotalScope: "right_column",
    });
    fireEvent.click(screen.getByRole("button", { name: "Ẩn" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Chuyển thành bảng thường" }),
    );
    expect(onHide).toHaveBeenCalled();
    expect(onDetach).toHaveBeenCalled();
  });

  it("báo ô chữ không cộng được và khi chưa chọn cột", () => {
    setup(
      pivotOf(),
      ROWS.map((r, i) => (i === 2 ? [...r.slice(0, 4), "chưa rõ"] : r)),
    );
    expect(screen.getByText(/1 ô chữ trong cột giá trị/)).toBeInTheDocument();
    setup(pivotOf({ rows: [], cols: [], values: [] }));
    expect(screen.getByText(/Chọn ít nhất một cột/)).toBeInTheDocument();
  });
});

describe("pivotPanel.helper", () => {
  const config = pivotOf();
  const source = resultOf(config).source!;

  it("cột số vào Giá trị là Tổng, cột chữ là Đếm; cột ngày nhóm theo tháng", () => {
    expect(addField(config, Zone.VALUES, 4, source).values?.[1]).toMatchObject({
      aggregate: "sum",
    });
    expect(addField(config, Zone.VALUES, 3, source).values?.[1]).toMatchObject({
      aggregate: "count",
    });
    expect(addField(config, Zone.ROWS, 0, source).rows?.[1]).toMatchObject({
      dateGroup: "month",
    });
  });

  it("đổi thứ tự và liệt kê giá trị theo thời gian, ô trống cuối", () => {
    const two = { ...config, ...addField(config, Zone.ROWS, 3, source) };
    expect(moveField(two, Zone.ROWS, 1, 0).rows?.map((f) => f.col)).toEqual([
      3, 1,
    ]);
    expect(filterOptions(config.cols[0], source).map((o) => o.label)).toEqual([
      "09/2026",
      "10/2026",
      "01/2027",
      "",
    ]);
  });
});

describe("SpreadsheetPivotRangePicker", () => {
  it("hiện vùng đang quét, dùng hoặc hủy", () => {
    const [onConfirm, onCancel] = [vi.fn(), vi.fn()];
    render(
      <SpreadsheetPivotRangePicker
        picking={{ name: "Pivot 1", text: "Data!A1:C9", issue: null }}
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );
    expect(screen.getByText("Data!A1:C9")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Dùng vùng này" }));
    fireEvent.click(screen.getByRole("button", { name: "Hủy" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});

describe("SpreadsheetPivotRemoveConfirm", () => {
  it("nêu tên sheet và pivot bị ảnh hưởng", () => {
    const onConfirm = vi.fn();
    render(
      <SpreadsheetPivotRemoveConfirm
        removing={{ name: "Dữ liệu", pivots: ["Pivot 1"] }}
        onConfirm={onConfirm}
        onCancel={vi.fn()}
      />,
    );
    expect(screen.getByText("Xóa sheet Dữ liệu?")).toBeInTheDocument();
    expect(screen.getByText(/Pivot 1 đang lấy số/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Xóa sheet" }));
    expect(onConfirm).toHaveBeenCalled();
  });
});
