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
    expect(cell("r0", "note").querySelector("input")).toBeNull();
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
    expect(document.querySelector("td input")).toBeNull();
    press("F2");
    expect(onOpenLink).toHaveBeenCalledWith("r1", "code");
  });

  it("chọn vùng bằng Shift, kéo chuột; chép ra bảng cách bằng tab; hiện số ô và tổng", () => {
    const rows = makeRows(3).map((r, i) => ({
      ...r,
      cells: { ...r.cells, amount: (i + 1) * 1000 },
    }));
    const { cell, press, pick, grid } = setup({
      rows,
      children: ({ formulaBar, grid: body, stats }) => (
        <>
          {formulaBar}
          {body}
          <output>{stats && `${stats.count}/${stats.sum}`}</output>
        </>
      ),
    });
    pick("r0", "code");
    press("ArrowRight", { shiftKey: true });
    press("ArrowDown", { shiftKey: true });
    expect(document.querySelectorAll("td[data-selected]")).toHaveLength(4);
    expect(screen.getByRole("status")).toHaveTextContent("4/3000");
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
    fireEvent.keyDown(screen.getByPlaceholderText("Tìm kiếm..."), {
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
    fireEvent.click(screen.getByRole("button", { name: /Sắp xếp tăng dần/ }));
    expect(onViewChange).toHaveBeenCalledWith({
      sort: { key: "amount", direction: "asc" },
      filters: {},
    });
  });

  it("lọc cột: danh sách chỉ lấy khi mở, tích rồi Áp dụng; chọn hết kết quả tìm", () => {
    const getFilterOptions = vi.fn(() =>
      ["", "1000", "1200000"].map((value) => ({
        value: value || "__BLANK__",
        label: value,
      })),
    );
    const { onViewChange } = setup({ getFilterOptions });
    const open = () =>
      fireEvent.click(screen.getByRole("button", { name: /cột Số tiền/ }));
    const apply = () =>
      fireEvent.click(screen.getByRole("button", { name: "Áp dụng" }));
    expect(getFilterOptions).not.toHaveBeenCalled();
    open();
    fireEvent.click(screen.getByRole("checkbox", { name: "1.200.000" }));
    apply();
    expect(onViewChange).toHaveBeenLastCalledWith({
      sort: null,
      filters: { amount: { values: ["1200000"] } },
    });
    open();
    fireEvent.click(screen.getByRole("checkbox", { name: /Trống/ }));
    apply();
    expect(onViewChange).toHaveBeenLastCalledWith({
      sort: null,
      filters: { amount: { values: ["__BLANK__"] } },
    });
  });

  it("chuột phải: lọc theo giá trị ô, ẩn cột; cột bắt buộc không ẩn được", () => {
    const onHideColumns = vi.fn();
    const { cell, onViewChange } = setup({
      onHideColumns,
      columns: [{ ...columns[0], required: true }, ...columns.slice(1)],
    });
    const item = (name: RegExp) => screen.getByRole("menuitem", { name });
    fireEvent.contextMenu(cell("r1", "code"));
    expect(item(/Ẩn cột/)).toBeDisabled();
    fireEvent.click(item(/Lọc theo giá trị ô này/));
    expect(onViewChange).toHaveBeenCalledWith({
      sort: null,
      filters: { code: { values: ["PDV-1"] } },
    });
    fireEvent.contextMenu(cell("r1", "note"));
    fireEvent.click(item(/Ẩn cột/));
    expect(onHideColumns).toHaveBeenCalledWith(["note"]);
  });

  it("ẩn cột thì chữ cột nhảy như Excel; tô sáng hàng, cột của ô đang đứng", () => {
    const { grid, pick } = setup({
      columns: [
        { ...columns[0], position: 0 },
        { ...columns[2], position: 2 },
      ],
    });
    expect(grid.querySelector('[data-col-header="1"]')).toHaveTextContent("C");
    pick("r1", "note");
    expect(screen.getByText("C2")).toBeInTheDocument();
    expect(grid.querySelector("style")?.textContent).toContain(
      '[aria-rowindex="2"] td[data-key]:not([data-key="note"])',
    );
  });

  it("hàng tổng ghi hai số ở cột có cả thu lẫn chi", () => {
    setup({
      totals: [{ label: "Tổng", cells: { amount: { in: 5, out: 7 } } }],
    });
    expect(screen.getByText("↓ 5")).toBeInTheDocument();
    expect(screen.getByText("↑ 7")).toBeInTheDocument();
  });

  it("không còn hàng nào thì hiện thông báo", () => {
    setup({ rows: [] });
    expect(screen.getByText("Không có hàng nào")).toBeInTheDocument();
  });

  it("chữ cột, số dòng: bấm chọn cả cột, cả hàng, góc chọn cả bảng", () => {
    const { grid } = setup();
    const selected = () => document.querySelectorAll("td[data-selected]");
    const tap = (selector: string) => {
      fireEvent.mouseDown(grid.querySelector(selector)!);
      fireEvent.mouseUp(window);
    };
    expect(grid.querySelector('[data-col-header="2"]')).toHaveTextContent("C");
    tap('[data-col-header="1"]');
    expect(selected()).toHaveLength(3);
    expect(screen.getByText("B1:B3")).toBeInTheDocument();
    tap('[data-row-header="1"]');
    expect(selected()).toHaveLength(3);
    expect(screen.getByText("A2:C2")).toBeInTheDocument();
    tap("[data-sheet-corner]");
    expect(selected()).toHaveLength(9);
  });

  it("thanh nhập: ô tiền nhận phép tính, Enter ghi và xuống hàng; ô chỉ xem khóa", () => {
    const { onEdit, pick, at } = setup();
    const bar = () => screen.getByRole("textbox", { name: "Nội dung ô" });
    pick("r0", "code");
    expect(bar()).toHaveAttribute("readonly");
    expect(bar()).toHaveValue("PDV-0");
    pick("r0", "amount");
    fireEvent.change(bar(), { target: { value: "=1200000+300000" } });
    fireEvent.keyDown(bar(), { key: "Enter" });
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onEdit).toHaveBeenCalledWith(
      [{ rowId: "r0", key: "amount", value: 1_500_000 }],
      0,
    );
    expect(at()).toBe("r1:amount");
    fireEvent.change(bar(), { target: { value: "9" } });
    fireEvent.keyDown(bar(), { key: "Escape" });
    fireEvent.blur(bar());
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it("gõ = ngay trong ô tiền thì tính, tham chiếu ô thì báo bỏ qua", () => {
    const { onEdit, pick, press } = setup();
    const type = (value: string) => {
      pick("r0", "amount");
      press("=");
      const input = screen.getByRole("textbox", { name: "Số tiền" });
      expect(input).toHaveValue("=");
      fireEvent.change(input, { target: { value } });
      fireEvent.keyDown(input, { key: "Enter" });
    };
    type("=2*50");
    expect(onEdit).toHaveBeenLastCalledWith(
      [{ rowId: "r0", key: "amount", value: 100 }],
      0,
    );
    type("=A1+1");
    expect(onEdit).toHaveBeenLastCalledWith([], 1);
  });

  it("kéo nút góc chép xuống; ô chỉ xem không có nút", () => {
    const rows = makeRows(3);
    const { onEdit, pick, cell } = setup({
      rows: [
        { ...rows[0], cells: { ...rows[0].cells, note: "x" } },
        rows[1],
        rows[2],
      ],
    });
    pick("r0", "code");
    expect(document.querySelector("[data-fill-handle]")).toBeNull();
    pick("r0", "note");
    fireEvent.mouseDown(document.querySelector("[data-fill-handle]")!);
    fireEvent.mouseOver(cell("r2", "note"));
    fireEvent.mouseUp(window);
    expect(onEdit).toHaveBeenCalledWith(
      [
        { rowId: "r1", key: "note", value: "x" },
        { rowId: "r2", key: "note", value: "x" },
      ],
      0,
    );
  });

  it("chuột phải: chọn ô vừa bấm; ô chỉ xem thì khóa Cắt, Dán, Xóa", () => {
    const { onEdit, cell, at } = setup({
      rows: makeRows(2).map((r) => ({
        ...r,
        cells: { ...r.cells, note: "x" },
      })),
    });
    const item = (name: RegExp) => screen.getByRole("menuitem", { name });
    fireEvent.contextMenu(cell("r1", "code"));
    expect(at()).toBe("r1:code");
    expect(item(/Sao chép/)).toBeEnabled();
    for (const name of [/Cắt/, /Dán/, /Chép xuống/, /Xóa nội dung/]) {
      expect(item(name)).toBeDisabled();
    }
    fireEvent.contextMenu(cell("r1", "note"));
    fireEvent.click(item(/Xóa nội dung/));
    expect(onEdit).toHaveBeenCalledWith(
      [{ rowId: "r1", key: "note", value: null }],
      0,
    );
  });

  it("kéo mép cột đổi độ rộng và nhớ trên máy", () => {
    const { grid } = setup({ widthsKey: "test" });
    const handle = grid.querySelector('[data-col-resize="amount"]')!;
    fireEvent.mouseDown(handle, { clientX: 100 });
    fireEvent.mouseMove(window, { clientX: 160 });
    fireEvent.mouseUp(window);
    expect(grid.querySelectorAll("col")[2]).toHaveStyle({ width: "160px" });
    expect(localStorage.getItem("v2.sheetGrid.widths.test")).toBe(
      '{"amount":160}',
    );
    localStorage.clear();
  });
});
