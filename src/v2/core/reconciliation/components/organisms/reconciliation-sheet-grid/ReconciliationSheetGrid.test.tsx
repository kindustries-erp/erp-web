import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EMPTY_SHEET_VIEW } from "../../../domain/rules/sheetGrid.rule";
import type { SheetGridColumn } from "../../../domain/types/sheetGrid.types";
import { ReconciliationSheetGrid } from "./ReconciliationSheetGrid";
import type { ReconciliationSheetGridProps } from "./ReconciliationSheetGrid.type";

const columns: SheetGridColumn[] = [
  { key: "code", header: "Mã", width: 100, format: "text", pinned: true },
  { key: "amount", header: "Số tiền", width: 100, format: "money", sum: true },
  { key: "note", header: "Ghi chú", width: 100, format: "text" },
];
const makeRows = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    id: `r${i}`,
    cells: { code: `PDV-${i}`, amount: null, note: null },
  }));

const setup = (over: Partial<ReconciliationSheetGridProps> = {}) => {
  const onEdit = vi.fn();
  const onViewChange = vi.fn();
  render(
    <ReconciliationSheetGrid
      ariaLabel="Đối soát"
      columns={columns}
      rows={makeRows(3)}
      view={EMPTY_SHEET_VIEW}
      onViewChange={onViewChange}
      describeCell={(_, key) =>
        key === "code" ? { link: true } : { editable: true }
      }
      getEditor={(_, key) => ({ type: key === "amount" ? "money" : "text" })}
      onEdit={onEdit}
      emptyLabel="Không có hàng nào"
      {...over}
    />,
  );
  const cell = (row: string, key: string) =>
    document.querySelector<HTMLElement>(
      `td[data-row="${row}"][data-key="${key}"]`,
    )!;
  const grid = screen.getByTestId("reconciliation-sheet-grid");
  const press = (key: string, more: object = {}) =>
    fireEvent.keyDown(grid, { key, ...more });
  const pick = (row: string, key: string, more: object = {}) => {
    fireEvent.mouseDown(cell(row, key), more);
    fireEvent.mouseUp(cell(row, key));
  };
  /** Ô đang đứng, dạng `hàng:cột`. */
  const at = () => {
    const id = grid.getAttribute("aria-activedescendant");
    const td = id ? document.getElementById(id) : null;
    return td && `${td.dataset.row}:${td.dataset.key}`;
  };
  return { onEdit, onViewChange, cell, grid, press, pick, at };
};

describe("ReconciliationSheetGrid", () => {
  it("bấm chỉ chọn ô; bấm đúp, điền rồi Enter: ghi ô và xuống hàng dưới", async () => {
    const { onEdit, cell, pick, grid, at } = setup();
    pick("r0", "note");
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(at()).toBe("r0:note");
    fireEvent.doubleClick(cell("r0", "note"));
    const input = screen.getByRole("textbox", { name: "Ghi chú" });
    fireEvent.change(input, { target: { value: "đã trả" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onEdit).toHaveBeenCalledWith(
      [{ rowId: "r0", key: "note", value: "đã trả" }],
      0,
    );
    expect(at()).toBe("r1:note");
    await waitFor(() => expect(grid).toHaveFocus());
  });

  it("gõ thẳng để sửa, Tab ghi và sang phải; Esc bỏ phần đang gõ", () => {
    const { onEdit, pick, press, at } = setup();
    pick("r0", "amount");
    press("5");
    const money = screen.getByRole("textbox", { name: "Số tiền" });
    fireEvent.keyDown(money, { key: "Tab" });
    expect(onEdit).toHaveBeenCalledWith(
      [{ rowId: "r0", key: "amount", value: 5 }],
      0,
    );
    expect(at()).toBe("r0:note");
    press("x");
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Ghi chú" }), {
      key: "Escape",
    });
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it("gõ ngày bằng chữ vào ô ngày; sai ngày thì báo bỏ qua", () => {
    const { onEdit, pick, press } = setup({
      getEditor: () => ({ type: "date" }),
    });
    const type = (value: string) => {
      pick("r0", "note");
      press("3");
      const input = screen.getByRole("textbox", { name: "Ghi chú" });
      fireEvent.change(input, { target: { value } });
      fireEvent.keyDown(input, { key: "Enter" });
    };
    type("31/12/2026");
    expect(onEdit).toHaveBeenLastCalledWith(
      [{ rowId: "r0", key: "note", value: "2026-12-31" }],
      0,
    );
    type("31/02/2026");
    expect(onEdit).toHaveBeenLastCalledWith([], 1);
  });

  it("phím đi qua mọi ô: mũi tên, Enter, Tab, Home, Ctrl+End", () => {
    const { press, pick, at } = setup();
    pick("r0", "code");
    press("ArrowRight");
    press("ArrowDown");
    expect(at()).toBe("r1:amount");
    press("Tab");
    press("Enter");
    expect(at()).toBe("r2:note");
    press("Home");
    expect(at()).toBe("r2:code");
    press("Home", { ctrlKey: true });
    expect(at()).toBe("r0:code");
    press("ArrowDown", { ctrlKey: true });
    expect(at()).toBe("r2:code");
  });

  it("F2 ở ô mã mở chứng từ, gõ chữ vào ô chỉ xem thì không làm gì", () => {
    const onOpenLink = vi.fn();
    const { press, pick } = setup({ onOpenLink });
    pick("r1", "code");
    press("x");
    expect(onOpenLink).not.toHaveBeenCalled();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    press("F2");
    expect(onOpenLink).toHaveBeenCalledWith("r1", "code");
  });

  it("chọn vùng bằng Shift, kéo chuột; chép ra bảng cách bằng tab; hiện số ô và tổng", () => {
    const rows = makeRows(3).map((r, i) => ({
      ...r,
      cells: { ...r.cells, amount: (i + 1) * 1000 },
    }));
    const { cell, press, pick, grid } = setup({ rows });
    pick("r0", "code");
    press("ArrowRight", { shiftKey: true });
    press("ArrowDown", { shiftKey: true });
    expect(document.querySelectorAll("td[data-selected]")).toHaveLength(4);
    expect(screen.getByRole("status")).toHaveTextContent("Số ô: 4Tổng: 3.000");
    const setData = vi.fn();
    fireEvent.copy(grid, { clipboardData: { setData } });
    expect(setData).toHaveBeenCalledWith(
      "text/plain",
      "PDV-0\t1000\nPDV-1\t2000",
    );
    fireEvent.mouseDown(cell("r0", "amount"));
    fireEvent.mouseOver(cell("r2", "note"));
    fireEvent.mouseUp(cell("r2", "note"));
    expect(document.querySelectorAll("td[data-selected]")).toHaveLength(6);
  });

  it("dán nhiều ô: đúng kiểu thì nhận, sai kiểu hoặc quá hàng cuối thì đếm bỏ qua", () => {
    const { onEdit, grid, pick } = setup();
    pick("r1", "amount");
    fireEvent.paste(grid, {
      clipboardData: { getData: () => "1.000\ta\nabc\tb\n5\tc" },
    });
    expect(onEdit).toHaveBeenCalledWith(
      [
        { rowId: "r1", key: "amount", value: 1000 },
        { rowId: "r1", key: "note", value: "a" },
        { rowId: "r2", key: "note", value: "b" },
      ],
      3,
    );
  });

  it("Ctrl+Z, Ctrl+Y, Ctrl+F, Ctrl+S gọi trang; phím trong bộ lọc cột không tới lưới", () => {
    const spies = {
      onUndo: vi.fn(),
      onRedo: vi.fn(),
      onFind: vi.fn(),
      onSave: vi.fn(),
    };
    const { press, onEdit } = setup(spies);
    for (const key of ["z", "y", "f", "s"]) press(key, { ctrlKey: true });
    for (const spy of Object.values(spies)) {
      expect(spy).toHaveBeenCalledTimes(1);
    }
    fireEvent.click(screen.getByRole("button", { name: /cột Số tiền/ }));
    fireEvent.keyDown(screen.getByPlaceholderText("Có chứa..."), {
      key: "Delete",
    });
    expect(onEdit).not.toHaveBeenCalled();
  });

  it("nhiều hàng chỉ vẽ phần đang thấy", () => {
    setup({ rows: makeRows(1000) });
    expect(document.querySelectorAll("tr[aria-rowindex]").length).toBeLessThan(
      60,
    );
  });

  it("hàng tổng, liên kết và sắp xếp cột", () => {
    const onOpenLink = vi.fn();
    const { onViewChange } = setup({
      onOpenLink,
      totals: [{ label: "Tổng thu", cells: { amount: 1_500_000 } }],
    });
    expect(screen.getByText("Tổng thu")).toBeInTheDocument();
    expect(screen.getByText("1.500.000")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "PDV-1" }));
    expect(onOpenLink).toHaveBeenCalledWith("r1", "code");
    fireEvent.click(screen.getByRole("button", { name: /cột Số tiền/ }));
    fireEvent.click(screen.getByRole("button", { name: "Tăng dần" }));
    expect(onViewChange).toHaveBeenCalledWith({
      sort: { key: "amount", direction: "asc" },
      filters: {},
    });
  });

  it("không còn hàng nào thì hiện thông báo", () => {
    setup({ rows: [] });
    expect(screen.getByText("Không có hàng nào")).toBeInTheDocument();
  });
});
