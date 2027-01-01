import { describe, expect, it, vi } from "vitest";
import type { SpreadsheetGridCellProps } from "./SpreadsheetGridCell";
import { gridCellPropsEqual } from "./gridCellEqual.helper";

const evalCell = { raw: "1", value: 1, display: "1", isFormula: false };
const make = (
  over: Partial<SpreadsheetGridCellProps> = {},
): SpreadsheetGridCellProps => ({
  row: 0,
  col: 0,
  width: 100,
  sheet: { id: "s", name: "S", rowCount: 1, colCount: 1, cells: {} },
  evalCell,
  isSelected: false,
  isActive: false,
  isEditing: false,
  editingValue: "",
  showFilterButton: false,
  evalMap: {},
  onMouseDown: vi.fn(),
  onMouseEnter: vi.fn(),
  onDoubleClick: vi.fn(),
  onChangeEditingValue: vi.fn(),
  onCommitEdit: vi.fn(),
  onCancelEdit: vi.fn(),
  onApplyFilter: vi.fn(),
  onSort: vi.fn(),
  ...over,
});

describe("gridCellPropsEqual", () => {
  it("ô khác đang gõ, hàm mới, bảng kết quả mới: không vẽ lại", () => {
    expect(gridCellPropsEqual(make(), make({ editingValue: "12" }))).toBe(true);
  });

  it("giá trị, vùng chọn, ghi chú hoặc độ rộng đổi: vẽ lại", () => {
    for (const over of [
      { evalCell: { ...evalCell, display: "2" } },
      { isActive: true },
      { isSelected: true },
      { note: "xem lại" },
      { width: 120 },
      { showFillHandle: true },
    ])
      expect(gridCellPropsEqual(make(), make(over))).toBe(false);
  });

  it("ô đang sửa và ô có nút lọc luôn vẽ lại", () => {
    const editing = make({ isEditing: true });
    expect(gridCellPropsEqual(editing, editing)).toBe(false);
    const filter = make({ showFilterButton: true });
    expect(gridCellPropsEqual(filter, filter)).toBe(false);
  });
});
