import {
  SpreadsheetContextTarget,
  SpreadsheetEditingSource,
} from "../../../model";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { evaluateWorkbook, type SpreadsheetSheet } from "../../../model";
import { SpreadsheetGrid, type SpreadsheetGridProps } from "./SpreadsheetGrid";

const sheet: SpreadsheetSheet = {
  id: "s1",
  name: "Sheet1",
  rowCount: 5,
  colCount: 4,
  cells: {
    A1: { raw: "100" },
    A2: { raw: "250" },
    A3: { raw: "=SUM(A1:A2)" },
  },
};

function baseProps(
  overrides: Partial<SpreadsheetGridProps> = {},
): SpreadsheetGridProps {
  return {
    sheet,
    evalMap: evaluateWorkbook([sheet]).s1,
    visibleRows: null,
    selection: { start: { row: 0, col: 0 }, end: { row: 0, col: 0 } },
    editingAddr: null,
    editingSource: null,
    editingValue: "",
    onSelect: vi.fn(),
    onStartEdit: vi.fn(),
    onCommitEdit: vi.fn(),
    onCancelEdit: vi.fn(),
    onChangeEditingValue: vi.fn(),
    onClearRange: vi.fn(),
    onResizeCol: vi.fn(),
    onApplyFilter: vi.fn(),
    onSort: vi.fn(),
    onCopyText: vi.fn(() => "1\t2"),
    onCutDone: vi.fn(),
    onPasteText: vi.fn(),
    onUndo: vi.fn(),
    onRedo: vi.fn(),
    onSave: vi.fn(),
    ...overrides,
  };
}

const gridEl = () =>
  document.querySelector('[data-spreadsheet-grid="true"]') as HTMLElement;

describe("SpreadsheetGrid", () => {
  it("renders evaluated formula values and triggers startEdit on double click", () => {
    const props = baseProps();
    render(<SpreadsheetGrid {...props} />);

    expect(screen.getByText("350")).toBeInTheDocument();
    fireEvent.doubleClick(
      document.querySelector('[data-cell="A3"]') as HTMLElement,
    );
    expect(props.onStartEdit).toHaveBeenCalledWith("A3");
  });

  it("returns focus to the grid after an edit ends so arrows move cells, not the page", () => {
    const onSelect = vi.fn();
    const editing = baseProps({
      editingAddr: "A1",
      editingSource: SpreadsheetEditingSource.CELL,
      editingValue: "5",
      onSelect,
    });
    const { rerender } = render(<SpreadsheetGrid {...editing} />);

    // Commit (Enter) unmounts the editor; parent clears editingAddr and moves selection down.
    rerender(
      <SpreadsheetGrid
        {...editing}
        editingAddr={null}
        editingSource={null}
        editingValue=""
        selection={{ start: { row: 1, col: 0 }, end: { row: 1, col: 0 } }}
      />,
    );
    expect(document.activeElement).toBe(gridEl());

    fireEvent.keyDown(gridEl(), { key: "ArrowDown" });
    expect(onSelect).toHaveBeenLastCalledWith({
      start: { row: 2, col: 0 },
      end: { row: 2, col: 0 },
    });
  });

  it("scrolls the newly active cell into view (nearest)", () => {
    const scrollSpy = vi.fn();
    Element.prototype.scrollIntoView = scrollSpy;
    const props = baseProps();
    const { rerender } = render(<SpreadsheetGrid {...props} />);
    expect(scrollSpy).not.toHaveBeenCalled();

    rerender(
      <SpreadsheetGrid
        {...props}
        selection={{ start: { row: 4, col: 3 }, end: { row: 4, col: 3 } }}
      />,
    );
    expect(scrollSpy).toHaveBeenCalledWith({
      block: "nearest",
      inline: "nearest",
    });
  });

  it("kéo fill handle từ A1 xuống A3 gọi onFillRange với vùng A1:A3", () => {
    const onFillRange = vi.fn();
    render(<SpreadsheetGrid {...baseProps({ onFillRange })} />);
    const handle = document.querySelector(
      '[data-fill-handle="true"]',
    ) as HTMLElement;
    expect(handle).toBeInTheDocument();
    fireEvent.mouseDown(handle);
    fireEvent.mouseEnter(
      document.querySelector('[data-cell="A3"]') as HTMLElement,
    );
    fireEvent.mouseUp(window);
    expect(onFillRange).toHaveBeenCalledWith({
      start: { row: 0, col: 0 },
      end: { row: 2, col: 0 },
    });
  });

  it("không có onFillRange thì không hiện fill handle", () => {
    render(<SpreadsheetGrid {...baseProps()} />);
    expect(document.querySelector('[data-fill-handle="true"]')).toBeNull();
  });
  it("double-click tay kéo cột tự giãn cột theo nội dung", () => {
    const props = baseProps();
    render(<SpreadsheetGrid {...props} />);
    const handle = document.querySelectorAll("thead th .cursor-col-resize")[0];
    fireEvent.doubleClick(handle as HTMLElement);
    expect(props.onResizeCol).toHaveBeenCalledWith(0, expect.any(Number));
    const width = (props.onResizeCol as ReturnType<typeof vi.fn>).mock
      .calls[0][1];
    expect(width).toBeGreaterThanOrEqual(56);
    expect(width).toBeLessThanOrEqual(400);
  });

  it("cột cố định: ô và header sticky theo left, dòng cố định sticky theo top", () => {
    const frozen = { ...sheet, freezeRow: 2, freezeCol: 1 };
    render(
      <SpreadsheetGrid
        {...baseProps({
          sheet: frozen,
          evalMap: evaluateWorkbook([frozen]).s1,
        })}
      />,
    );
    const a3 = document.querySelector('[data-cell="A3"]') as HTMLElement;
    const b3 = document.querySelector('[data-cell="B3"]') as HTMLElement;
    expect(a3.style.position).toBe("sticky");
    expect(a3.style.left).toBe("44px");
    expect(b3.style.position).toBe("");
    const row2 = document.querySelector('[data-cell="A2"]')!.closest("tr")!;
    expect(row2.style.top).toBe("56px");
    const headerA = document.querySelectorAll("thead th")[1] as HTMLElement;
    expect(headerA.style.position).toBe("sticky");
  });
  it("chuột phải trên ô, số dòng, tiêu đề cột mở menu đúng target", () => {
    const onOpenContextMenu = vi.fn();
    render(<SpreadsheetGrid {...baseProps({ onOpenContextMenu })} />);
    fireEvent.contextMenu(
      document.querySelector('[data-cell="B3"]') as HTMLElement,
      { clientX: 5, clientY: 6 },
    );
    fireEvent.contextMenu(
      document.querySelector('[data-row-header="4"]') as HTMLElement,
    );
    fireEvent.contextMenu(
      document.querySelector('[data-col-header="2"]') as HTMLElement,
    );
    expect(onOpenContextMenu).toHaveBeenNthCalledWith(
      1,
      { x: 5, y: 6 },
      SpreadsheetContextTarget.CELL,
      { row: 2, col: 1 },
    );
    expect(onOpenContextMenu.mock.calls[1][1]).toBe(
      SpreadsheetContextTarget.ROW_HEADER,
    );
    expect(onOpenContextMenu.mock.calls[1][2]).toEqual({ row: 4, col: 0 });
    expect(onOpenContextMenu.mock.calls[2][2]).toEqual({ row: 0, col: 2 });
  });
  it("không vẽ cột ẩn; double-click dấu ẩn ở header gọi onUnhideAt", () => {
    const hidden = { ...sheet, hiddenCols: [1], hiddenRows: [1] };
    const onUnhideAt = vi.fn();
    render(
      <SpreadsheetGrid
        {...baseProps({
          sheet: hidden,
          visibleRows: new Set([0, 2, 3, 4]),
          onUnhideAt,
        })}
      />,
    );
    expect(document.querySelector('[data-col-header="1"]')).toBeNull();
    expect(document.querySelector('[data-cell="B1"]')).toBeNull();
    expect(document.querySelector('[data-row-header="1"]')).toBeNull();
    fireEvent.doubleClick(
      document.querySelector('[data-col-header="2"]') as HTMLElement,
    );
    expect(onUnhideAt).toHaveBeenCalledWith("col", 1);
    fireEvent.doubleClick(
      document.querySelector('[data-row-header="2"]') as HTMLElement,
    );
    expect(onUnhideAt).toHaveBeenCalledWith("row", 1);
  });

  it("click số dòng chọn cả dòng", () => {
    const props = baseProps();
    render(<SpreadsheetGrid {...props} />);
    fireEvent.mouseDown(
      document.querySelector('[data-row-header="2"]') as HTMLElement,
      { button: 0 },
    );
    expect(props.onSelect).toHaveBeenCalledWith({
      start: { row: 2, col: 0 },
      end: { row: 2, col: 3 },
    });
    fireEvent.mouseUp(window);
  });

  it("ô gộp vẽ một khối có rowSpan/colSpan; ô bị phủ không vẽ; cột ẩn trừ khỏi span", () => {
    const merged = {
      ...sheet,
      merges: [{ row: 0, col: 0, rowSpan: 2, colSpan: 3 }],
      hiddenCols: [1],
    };
    render(<SpreadsheetGrid {...baseProps({ sheet: merged })} />);
    const a1 = document.querySelector('[data-cell="A1"]') as HTMLElement;
    expect(a1.getAttribute("rowspan")).toBe("2");
    expect(a1.getAttribute("colspan")).toBe("2");
    expect(a1).toHaveTextContent("100");
    for (const addr of ["B1", "C1", "A2", "C2"])
      expect(document.querySelector(`[data-cell="${addr}"]`)).toBeNull();
    expect(document.querySelector('[data-cell="D1"]')).not.toBeNull();
  });

  it("ô có ghi chú hiện tam giác góc; Shift+F2 gọi onEditNote", () => {
    const onEditNote = vi.fn();
    const noted = {
      ...sheet,
      cells: { ...sheet.cells, B2: { raw: "", note: "Kiểm tra" } },
    };
    render(<SpreadsheetGrid {...baseProps({ sheet: noted, onEditNote })} />);
    const b2 = document.querySelector('[data-cell="B2"]') as HTMLElement;
    expect(b2.querySelector('[data-cell-note="true"]')).not.toBeNull();
    expect(
      document.querySelector('[data-cell="A1"] [data-cell-note="true"]'),
    ).toBeNull();
    fireEvent.keyDown(gridEl(), { key: "F2", shiftKey: true });
    expect(onEditNote).toHaveBeenCalledTimes(1);
  });

  it("shows filter buttons only on columns inside filterColRange", () => {
    const filtered: SpreadsheetSheet = {
      ...baseProps().sheet,
      filterRow: 0,
      filterColRange: [1, 2],
    };
    render(
      <SpreadsheetGrid
        {...baseProps({
          sheet: filtered,
          evalMap: evaluateWorkbook([filtered]).s1,
        })}
      />,
    );
    const a1 = document.querySelector('[data-cell="A1"]') as HTMLElement;
    const b1 = document.querySelector('[data-cell="B1"]') as HTMLElement;
    const c1 = document.querySelector('[data-cell="C1"]') as HTMLElement;
    const d1 = document.querySelector('[data-cell="D1"]') as HTMLElement;
    expect(a1.querySelector("button")).toBeNull();
    expect(b1.querySelector("button")).not.toBeNull();
    expect(c1.querySelector("button")).not.toBeNull();
    expect(d1.querySelector("button")).toBeNull();
  });

  it("suppresses neighbor grid border-r and border-b when a cell has custom left/top border", () => {
    const bordered: SpreadsheetSheet = {
      ...baseProps().sheet,
      cells: {
        B2: {
          raw: "x",
          style: {
            border: {
              top: { style: "thin" as never, color: "var(--foreground)" },
              left: { style: "thin" as never, color: "var(--foreground)" },
            },
          },
        },
      },
    };
    render(
      <SpreadsheetGrid
        {...baseProps({
          sheet: bordered,
          evalMap: evaluateWorkbook([bordered]).s1,
        })}
      />,
    );
    const a2 = document.querySelector('[data-cell="A2"]') as HTMLElement;
    const b1 = document.querySelector('[data-cell="B1"]') as HTMLElement;
    expect(a2.className.split(/\s+/)).not.toContain("border-r");
    expect(b1.className.split(/\s+/)).not.toContain("border-b");
  });

  it("mở trang và đổi sheet: lưới nhận phím ngay, không cần bấm ô", () => {
    const onSelect = vi.fn();
    const onStepSheet = vi.fn();
    const props = baseProps({ onSelect, onStepSheet });
    const { rerender } = render(
      <>
        <button>Sheet2</button>
        <SpreadsheetGrid {...props} />
      </>,
    );
    expect(gridEl()).toHaveFocus();
    // Bấm tên sheet: con trỏ nằm ở nút, sheet đổi thì về lưới.
    screen.getByText("Sheet2").focus();
    rerender(
      <>
        <button>Sheet2</button>
        <SpreadsheetGrid {...props} sheet={{ ...sheet, id: "s2" }} />
      </>,
    );
    expect(gridEl()).toHaveFocus();
    // Bấm lại đúng sheet đang mở: mũi tên vẫn về lưới.
    screen.getByText("Sheet2").focus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(onSelect).toHaveBeenCalledWith({
      start: { row: 1, col: 0 },
      end: { row: 1, col: 0 },
    });
    fireEvent.keyDown(document.activeElement!, {
      key: "ArrowDown",
      altKey: true,
    });
    expect(onStepSheet).toHaveBeenCalledWith(1);
  });
});
