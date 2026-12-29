import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import type { ColumnDef } from "@tanstack/react-table";
import { TableHarness } from "../mocks/V2StandardTable.table-harness";
import type { V2Column } from "../V2StandardTable.type";
import { V2Popover } from "@/v2/shared/components/molecules/v2-popover";
import { V2TableBodyRows } from "./V2StandardTable.body";

type Row = { id: string; code: string };

const columns: ColumnDef<Row, unknown>[] = [
  { id: "code", accessorKey: "code", header: "Mã" },
];

const columnsByKey = new Map<string, V2Column<Row>>([
  ["code", { key: "code", label: "Mã", cell: (row) => row.code }],
]);

const renderBody = (
  data: Row[],
  overrides: {
    loading?: boolean;
    expandedKeys?: Set<string>;
    renderExpandedRow?: (row: Row, index: number) => React.ReactNode;
    onRowClick?: (row: Row) => void;
    onRowDoubleClick?: (row: Row) => void;
    selectOnRowClick?: boolean;
  } = {},
) =>
  render(
    <TableHarness data={data} columns={columns}>
      {(table) => (
        <V2TableBodyRows
          table={table}
          layoutKey="layout"
          columnsByKey={columnsByKey}
          colSpan={2}
          loading={overrides.loading ?? false}
          emptyLabel="Không có dữ liệu"
          loadingLabel="Đang tải dữ liệu..."
          menuRowKey={null}
          onRowContextMenu={vi.fn()}
          expandedKeys={overrides.expandedKeys}
          renderExpandedRow={overrides.renderExpandedRow}
          onRowClick={overrides.onRowClick}
          onRowDoubleClick={overrides.onRowDoubleClick}
          selectOnRowClick={overrides.selectOnRowClick}
        />
      )}
    </TableHarness>,
  );

describe("V2TableBodyRows", () => {
  it("renders the data rows with their cells", () => {
    renderBody([{ id: "1", code: "HD-001" }]);
    expect(screen.getByText("HD-001")).toBeInTheDocument();
  });

  it("shows the empty label when there are no rows and no loading", () => {
    renderBody([]);
    expect(screen.getByText("Không có dữ liệu")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("shows skeleton bars instead of the empty label while loading with no rows", () => {
    renderBody([], { loading: true });
    expect(screen.getAllByTestId("v2-table-skeleton-bar")).toHaveLength(5);
    expect(screen.queryByText("Không có dữ liệu")).not.toBeInTheDocument();
  });

  it("keeps the existing rows dimmed instead of skeleton while reloading", () => {
    const { container } = renderBody([{ id: "1", code: "HD-001" }], {
      loading: true,
    });
    expect(screen.queryAllByTestId("v2-table-skeleton-bar")).toHaveLength(0);
    expect(container.querySelector("tbody")).toHaveClass("opacity-60");
  });

  it("renders expanded row content when row id is in expandedKeys", () => {
    renderBody(
      [
        { id: "1", code: "HD-001" },
        { id: "2", code: "HD-002" },
      ],
      {
        expandedKeys: new Set(["0"]),
        renderExpandedRow: (row) => <div>Chi tiết {row.code}</div>,
      },
    );
    expect(screen.getByText("Chi tiết HD-001")).toBeInTheDocument();
    expect(screen.queryByText("Chi tiết HD-002")).not.toBeInTheDocument();
  });

  it("calls onRowDoubleClick with the row when the row is double-clicked", () => {
    const onRowDoubleClick = vi.fn();
    renderBody([{ id: "1", code: "HD-001" }], { onRowDoubleClick });
    fireEvent.doubleClick(screen.getByText("HD-001"));
    expect(onRowDoubleClick).toHaveBeenCalledWith({ id: "1", code: "HD-001" });
  });

  it("ignores double-clicks on interactive elements inside the row", () => {
    const onRowDoubleClick = vi.fn();
    const buttonColumns: ColumnDef<Row, unknown>[] = [
      {
        id: "code",
        accessorKey: "code",
        header: "Mã",
        cell: ({ getValue }) => (
          <button type="button">{String(getValue())}</button>
        ),
      },
    ];
    render(
      <TableHarness
        data={[{ id: "1", code: "HD-001" }]}
        columns={buttonColumns}
      >
        {(table) => (
          <V2TableBodyRows
            table={table}
            layoutKey="layout"
            columnsByKey={columnsByKey}
            colSpan={2}
            loading={false}
            emptyLabel="Không có dữ liệu"
            loadingLabel="Đang tải dữ liệu..."
            menuRowKey={null}
            onRowContextMenu={vi.fn()}
            onRowDoubleClick={onRowDoubleClick}
          />
        )}
      </TableHarness>,
    );
    fireEvent.doubleClick(screen.getByRole("button", { name: "HD-001" }));
    expect(onRowDoubleClick).not.toHaveBeenCalled();
  });

  it("toggles row selection on row click only when selectOnRowClick is true", () => {
    const { rerender } = renderBody([{ id: "1", code: "HD-001" }]);
    const row = screen.getByText("HD-001").closest("tr")!;
    fireEvent.click(screen.getByText("HD-001"));
    expect(row).not.toHaveAttribute("data-state", "selected");

    rerender(
      <TableHarness data={[{ id: "1", code: "HD-001" }]} columns={columns}>
        {(table) => (
          <V2TableBodyRows
            table={table}
            layoutKey="layout"
            columnsByKey={columnsByKey}
            colSpan={2}
            loading={false}
            emptyLabel="Không có dữ liệu"
            loadingLabel="Đang tải dữ liệu..."
            menuRowKey={null}
            onRowContextMenu={vi.fn()}
            selectOnRowClick
          />
        )}
      </TableHarness>,
    );
    fireEvent.click(screen.getByText("HD-001"));
    expect(screen.getByText("HD-001").closest("tr")).toHaveAttribute(
      "data-state",
      "selected",
    );
    fireEvent.click(screen.getByText("HD-001"));
    expect(screen.getByText("HD-001").closest("tr")).not.toHaveAttribute(
      "data-state",
      "selected",
    );
  });

  it("skips single-click row selection when double-clicking to open detail", () => {
    vi.useFakeTimers();
    try {
      const onRowDoubleClick = vi.fn();
      renderBody([{ id: "1", code: "HD-001" }], {
        selectOnRowClick: true,
        onRowDoubleClick,
      });
      const cell = screen.getByText("HD-001");
      const row = cell.closest("tr")!;

      fireEvent.click(cell, { detail: 1 });
      fireEvent.click(cell, { detail: 2 });
      fireEvent.doubleClick(cell);
      act(() => {
        vi.advanceTimersByTime(220);
      });

      expect(onRowDoubleClick).toHaveBeenCalledTimes(1);
      expect(row).not.toHaveAttribute("data-state", "selected");

      fireEvent.click(cell, { detail: 1 });
      act(() => {
        vi.advanceTimersByTime(220);
      });
      expect(row).toHaveAttribute("data-state", "selected");
    } finally {
      vi.useRealTimers();
    }
  });

  it("does not re-render unaffected rows when a single row selection changes", () => {
    const renderCounts = new Map<string, number>();
    const trackedColumns: ColumnDef<Row>[] = [
      {
        id: "code",
        cell: ({ row }) => {
          const id = row.original.id;
          renderCounts.set(id, (renderCounts.get(id) ?? 0) + 1);
          return <span>{row.original.code}</span>;
        },
      },
    ];
    const trackedColumnsByKey = new Map<string, V2Column<Row>>([
      ["code", { key: "code", label: "Mã", cell: (r) => r.code }],
    ]);
    const items: Row[] = [
      { id: "1", code: "HD-001" },
      { id: "2", code: "HD-002" },
      { id: "3", code: "HD-003" },
    ];
    const stableContextMenu = vi.fn();

    render(
      <TableHarness data={items} columns={trackedColumns}>
        {(table) => (
          <V2TableBodyRows
            table={table}
            layoutKey="layout"
            columnsByKey={trackedColumnsByKey}
            colSpan={2}
            loading={false}
            emptyLabel="Không có dữ liệu"
            loadingLabel="Đang tải dữ liệu..."
            menuRowKey={null}
            onRowContextMenu={stableContextMenu}
            selectOnRowClick
          />
        )}
      </TableHarness>,
    );

    expect(renderCounts.get("1")).toBe(1);
    expect(renderCounts.get("2")).toBe(1);
    expect(renderCounts.get("3")).toBe(1);

    fireEvent.click(screen.getByText("HD-001"));

    expect(renderCounts.get("1")).toBe(1);
    expect(renderCounts.get("2")).toBe(1);
    expect(renderCounts.get("3")).toBe(1);
    expect(screen.getByText("HD-001").closest("tr")).toHaveAttribute(
      "data-state",
      "selected",
    );
  });

  it("chỉ hiện AppTooltip cho cell khi nội dung bị ellipsis", () => {
    renderBody([{ id: "1", code: "HD-001" }]);
    const cell = screen.getByText("HD-001").closest("td")!;
    Object.defineProperty(cell, "scrollWidth", {
      value: 80,
      configurable: true,
    });
    Object.defineProperty(cell, "clientWidth", {
      value: 80,
      configurable: true,
    });
    fireEvent.focus(cell);
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    Object.defineProperty(cell, "scrollWidth", {
      value: 160,
      configurable: true,
    });
    fireEvent.focus(cell);
    expect(screen.getByRole("tooltip")).toHaveTextContent("HD-001");
  });

  it("chỉ hiện tooltip khi hover đủ 350ms và hủy nếu rời chuột sớm", () => {
    vi.useFakeTimers();
    try {
      renderBody([{ id: "1", code: "HD-001" }]);
      const cell = screen.getByText("HD-001").closest("td")!;
      Object.defineProperty(cell, "scrollWidth", {
        value: 160,
        configurable: true,
      });
      Object.defineProperty(cell, "clientWidth", {
        value: 80,
        configurable: true,
      });

      fireEvent.mouseEnter(cell);
      act(() => {
        vi.advanceTimersByTime(200);
      });
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

      fireEvent.mouseLeave(cell);
      act(() => {
        vi.advanceTimersByTime(300);
      });
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

      fireEvent.mouseEnter(cell);
      act(() => {
        vi.advanceTimersByTime(350);
      });
      expect(screen.getByRole("tooltip")).toHaveTextContent("HD-001");
    } finally {
      vi.useRealTimers();
    }
  });

  describe("ô bị cắt chữ có popover bên trong", () => {
    const popoverColumns: ColumnDef<Row, unknown>[] = [
      {
        id: "code",
        accessorKey: "code",
        header: "Mã",
        cell: ({ getValue }) => (
          <V2Popover
            content={<input aria-label="ô trong popover" />}
            trigger={<button type="button">{String(getValue())}</button>}
          />
        ),
      },
    ];
    const renderTruncated = () => {
      render(
        <TableHarness
          data={[{ id: "1", code: "HD-001" }]}
          columns={popoverColumns}
        >
          {(table) => (
            <V2TableBodyRows
              table={table}
              layoutKey="layout"
              columnsByKey={columnsByKey}
              colSpan={2}
              loading={false}
              emptyLabel="Không có dữ liệu"
              loadingLabel="Đang tải dữ liệu..."
              menuRowKey={null}
              onRowContextMenu={vi.fn()}
            />
          )}
        </TableHarness>,
      );
      const button = screen.getByRole("button", { name: "HD-001" });
      const cell = button.closest("td")!;
      Object.defineProperty(cell, "scrollWidth", { value: 160 });
      Object.defineProperty(cell, "clientWidth", { value: 80 });
      return { button, cell };
    };
    const press = (button: HTMLElement) => {
      fireEvent.pointerDown(button);
      act(() => button.focus());
      fireEvent.pointerUp(button);
      fireEvent.click(button);
    };

    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it("hiện tooltip không dựng lại ô và nút trong ô", () => {
      const { button, cell } = renderTruncated();
      fireEvent.mouseEnter(cell);
      act(() => vi.advanceTimersByTime(350));
      expect(screen.getByRole("tooltip")).toHaveTextContent("HD-001");
      expect(cell.isConnected).toBe(true);
      expect(button.isConnected).toBe(true);
    });

    it.each([30, 330, 900])(
      "bấm nút sau khi rê %ims: popover mở và giữ nguyên, tooltip không chen vào",
      (hoverMs) => {
        const { button, cell } = renderTruncated();
        fireEvent.mouseEnter(cell);
        act(() => vi.advanceTimersByTime(hoverMs));
        press(button);
        act(() => vi.advanceTimersByTime(1000));
        expect(screen.getByLabelText("ô trong popover")).toBeInTheDocument();
        expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
      },
    );

    it("chạm bị hủy để cuộn (pointercancel) thì focus bàn phím vẫn mở tooltip", () => {
      const { button } = renderTruncated();
      fireEvent.pointerDown(button);
      fireEvent.pointerCancel(button);
      act(() => button.focus());
      expect(screen.getByRole("tooltip")).toBeInTheDocument();
    });

    it("focus rời ô thì tooltip đóng", () => {
      const { button } = renderTruncated();
      act(() => button.focus());
      expect(screen.getByRole("tooltip")).toBeInTheDocument();
      act(() => button.blur());
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    });
  });

  it("gọi onRowClick khi click bình thường và bỏ qua khi đang bôi đen, bỏ bôi đen hoặc kéo chuột", () => {
    const onRowClick = vi.fn();
    renderBody([{ id: "1", code: "HD-001" }], { onRowClick });
    const cell = screen.getByText("HD-001");

    // 1. Click bình thường -> mở drawer
    fireEvent.mouseDown(cell, { clientX: 10, clientY: 10 });
    fireEvent.click(cell, { clientX: 10, clientY: 10 });
    expect(onRowClick).toHaveBeenCalledTimes(1);
    expect(onRowClick).toHaveBeenLastCalledWith({ id: "1", code: "HD-001" });

    // 2. Kéo chuột > 4px -> không mở drawer
    fireEvent.mouseDown(cell, { clientX: 10, clientY: 10 });
    fireEvent.click(cell, { clientX: 25, clientY: 10 });
    expect(onRowClick).toHaveBeenCalledTimes(1);

    // 3. Đang có text selection khi click -> không mở drawer
    const getSelectionSpy = vi.spyOn(window, "getSelection").mockReturnValue({
      toString: () => "HD-001",
    } as unknown as Selection);
    try {
      fireEvent.mouseDown(cell, { clientX: 10, clientY: 10 });
      fireEvent.click(cell, { clientX: 10, clientY: 10 });
      expect(onRowClick).toHaveBeenCalledTimes(1);

      // 4. Đang có selection lúc mouseDown, trình duyệt xóa selection trước khi click -> vẫn không mở drawer
      fireEvent.mouseDown(cell, { clientX: 10, clientY: 10 });
      getSelectionSpy.mockReturnValue({
        toString: () => "",
      } as unknown as Selection);
      fireEvent.click(cell, { clientX: 10, clientY: 10 });
      expect(onRowClick).toHaveBeenCalledTimes(1);
    } finally {
      getSelectionSpy.mockRestore();
    }
  });
});
