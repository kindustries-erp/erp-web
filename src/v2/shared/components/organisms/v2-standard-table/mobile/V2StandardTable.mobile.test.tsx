import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, within } from "@testing-library/react";
import { V2StandardTableMobile } from "./V2StandardTable.mobile";
import {
  makeColumns,
  makeRows,
  mockViewport,
  renderTable,
} from "../mocks/V2StandardTable.fixture";

const render = (overrides: Parameters<typeof renderTable>[1] = {}) =>
  renderTable(V2StandardTableMobile, overrides);

describe("V2StandardTableMobile", () => {
  beforeEach(() => mockViewport(true));
  afterEach(() => vi.restoreAllMocks());

  it("renders cards instead of a table, with title, subtitle and meta", () => {
    render();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    const first = screen.getAllByRole("listitem")[0];
    expect(within(first).getByText("#1")).toBeInTheDocument();
    expect(within(first).getByText("HD-001")).toBeInTheDocument();
    expect(within(first).getByText("Alpha")).toBeInTheDocument();
    expect(within(first).getByText("Số lượng")).toBeInTheDocument();
    expect(within(first).getByText("Ngày")).toBeInTheDocument();
  });

  it("renders status badge next to STT in card header", () => {
    const columnsWithBadge: NonNullable<
      Parameters<typeof render>[0]
    >["columns"] = [
      ...makeColumns(),
      {
        key: "status",
        label: "Trạng thái",
        mobileSlot: "badge",
        cell: () => <span>Đã duyệt</span>,
      },
    ];
    render({ columns: columnsWithBadge });
    const first = screen.getAllByRole("listitem")[0];
    expect(within(first).getByText("#1")).toBeInTheDocument();
    expect(within(first).getByText("Đã duyệt")).toBeInTheDocument();
  });

  it("renders multiple badges side-by-side next to STT in card header", () => {
    const columnsWithBadges: NonNullable<
      Parameters<typeof render>[0]
    >["columns"] = [
      ...makeColumns(),
      {
        key: "status",
        label: "Trạng thái",
        mobileSlot: "badge",
        cell: () => <span>Đã duyệt</span>,
      },
      {
        key: "orderingStatus",
        label: "Tiến độ đặt",
        mobileSlot: "badge",
        cell: () => <span>Một phần</span>,
      },
    ];
    render({ columns: columnsWithBadges });
    const first = screen.getAllByRole("listitem")[0];
    expect(within(first).getByText("#1")).toBeInTheDocument();
    expect(within(first).getByText("Đã duyệt")).toBeInTheDocument();
    expect(within(first).getByText("Một phần")).toBeInTheDocument();
  });

  it("scrolls the card list inside its own container, keeping pagination fixed", () => {
    render({ items: makeRows(3), total: 3 });
    const list = screen.getAllByRole("listitem")[0].parentElement;
    expect(list?.parentElement).toHaveClass("overflow-y-auto", "flex-1");
    expect(
      screen.getByLabelText("Trang sau").closest(".shrink-0"),
    ).not.toBeNull();
  });

  it("does not offer header filters or column settings", () => {
    render();
    expect(screen.queryByLabelText("Tùy chỉnh cột")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Lọc cột Mã" }),
    ).not.toBeInTheDocument();
  });

  it("continues the STT on later pages and paginates", () => {
    const onQueryChange = vi.fn();
    render({
      items: makeRows(20, 20),
      initialQuery: { page: 2, pageSize: 20 },
      onQueryChange,
    });
    expect(screen.getByText("#21")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Trang sau"));
    expect(onQueryChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 3 }),
    );
  });

  it("shows empty and loading states", () => {
    const { unmount } = render({ items: [], total: 0 });
    expect(screen.getByText("Không có dữ liệu")).toBeInTheDocument();
    unmount();
    render({ items: [], total: 0, loading: true });
    expect(screen.getByText("Đang tải dữ liệu...")).toBeInTheDocument();
  });

  it("shows card skeletons while loading and none when reloading with cards", () => {
    const { unmount } = render({ items: [], total: 0, loading: true });
    expect(screen.getAllByTestId("v2-table-skeleton-bar")).toHaveLength(3);
    unmount();
    render({ items: makeRows(2), total: 2, loading: true });
    expect(screen.queryAllByTestId("v2-table-skeleton-bar")).toHaveLength(0);
  });

  it("selects cards by key", () => {
    const onSelectionChange = vi.fn();
    render({ enableRowSelection: true, onSelectionChange });
    fireEvent.click(screen.getAllByRole("checkbox", { name: "Chọn dòng" })[1]);
    expect(onSelectionChange).toHaveBeenLastCalledWith(["r2"]);
    expect(screen.getByText("Đã chọn 1")).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("checkbox", { name: "Chọn dòng" })[1]);
    expect(onSelectionChange).toHaveBeenLastCalledWith([]);
  });

  it("toggles card selection on card click when selectOnRowClick is enabled", () => {
    const onSelectionChange = vi.fn();
    render({
      enableRowSelection: true,
      selectOnRowClick: true,
      onSelectionChange,
    });
    fireEvent.click(screen.getByText("HD-002"));
    expect(onSelectionChange).toHaveBeenLastCalledWith(["r2"]);
    fireEvent.click(screen.getAllByRole("checkbox", { name: "Chọn dòng" })[1]);
    expect(onSelectionChange).toHaveBeenLastCalledWith([]);
  });

  it("runs row actions from the card menu", () => {
    const run = vi.fn();
    render({
      rowActions: (row) => [
        { items: [{ label: "Xóa", onClick: () => run(row.id) }] },
      ],
    });
    fireEvent.click(
      screen.getAllByRole("button", { name: "Thao tác khác" })[0],
    );
    fireEvent.click(screen.getByText("Xóa"));
    expect(run).toHaveBeenCalledWith("r1");
  });

  it("filters locally in client mode and clears from the toolbar", () => {
    render({
      mode: "client",
      items: makeRows(45),
      total: undefined,
      initialQuery: { pageSize: 20, columnFilters: { name: ["Alpha"] } },
    });
    expect(screen.getByText("1–20 / 23")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Xóa bộ lọc (1)" }));
    expect(screen.getByText("1–20 / 45")).toBeInTheDocument();
  });

  it("toolbar rút gọn: có nhóm lọc, làm mới, tạo mới; không có chế độ xem và toàn màn hình", () => {
    const onRefresh = vi.fn();
    const onChange = vi.fn();
    render({
      toolbar: {
        filterGroup: {
          items: [
            { key: "all", label: "Tất cả" },
            { key: "new", label: "Mới" },
          ],
          activeKey: "all",
          onChange,
        },
        viewModes: {
          items: [{ key: "overview", label: "Tổng quan" }],
          activeKey: "overview",
          onSelect: vi.fn(),
        },
        onRefresh,
        create: { label: "Đồng bộ", onClick: vi.fn() },
      },
    });
    expect(screen.getByRole("button", { name: "Đồng bộ" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Làm mới" }));
    expect(onRefresh).toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Toàn màn hình" })).toBeNull();

    fireEvent.click(screen.getByTestId("v2-table-mobile-search-filter-btn"));
    expect(screen.queryByRole("option", { name: /Tổng quan/ })).toBeNull();
    fireEvent.click(screen.getByRole("option", { name: /Mới/ }));
    expect(onChange).toHaveBeenCalledWith("new");
  });

  it("opens unified search and column filter bottom sheet on mobile", () => {
    const onQueryChange = vi.fn();
    render({
      toolbar: { search: {}, filterPanel: {} },
      onQueryChange,
    });
    fireEvent.click(screen.getByTestId("v2-table-mobile-search-filter-btn"));
    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText(/Bộ lọc theo cột/)).toBeInTheDocument();
    const row = within(dialog).getByRole("button", { name: "Mã" });
    expect(row).toHaveClass("h-11");
    fireEvent.click(row);
    expect(
      within(dialog).getByRole("button", { name: "Sắp xếp tăng dần" }),
    ).toBeInTheDocument();
    fireEvent.click(row);

    const searchInput = within(dialog).getByLabelText("Tìm kiếm...");
    fireEvent.change(searchInput, { target: { value: "HD-001" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Áp dụng" }));

    expect(onQueryChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: "HD-001" }),
    );
  });
});
