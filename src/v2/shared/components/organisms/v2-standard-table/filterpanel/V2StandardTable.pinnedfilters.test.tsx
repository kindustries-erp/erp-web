import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { V2StandardTableDesktop } from "../desktop/V2StandardTable.desktop";
import { V2StandardTableMobile } from "../mobile/V2StandardTable.mobile";
import {
  demoFetchOptions,
  mockViewport,
  renderTable,
} from "../mocks/V2StandardTable.fixture";
import { createViewStorage } from "../mocks/V2StandardTable.views.fixture";
import type { V2StandardTableProps } from "../V2StandardTable.type";
import type { DemoRow } from "../mocks/V2StandardTable.fixture";
import type { V2ViewPresetState } from "../toolbar/V2StandardTable.toolbar.type";

const setup = (
  saved: V2ViewPresetState | null = null,
  overrides: Partial<V2StandardTableProps<DemoRow>> = {},
  Component: typeof V2StandardTableDesktop = V2StandardTableDesktop,
) => {
  const storage = createViewStorage(saved);
  const onQueryChange = vi.fn();
  renderTable(Component, {
    viewPresetStorage: storage,
    onQueryChange,
    mode: "server",
    toolbar: {
      filterPanel: {
        pinnable: true,
        defaultPinnedKeys: ["createdAt", "name"],
        defaultOpen: false,
      },
    },
    ...overrides,
  });
  return { storage, onQueryChange };
};
const pinnedKeys = () =>
  screen
    .queryAllByTestId(/^pinned-filter-/)
    .map((el) => el.getAttribute("data-testid")!.replace("pinned-filter-", ""));

describe("bộ lọc ghim của V2StandardTable", () => {
  beforeEach(() => mockViewport(false));
  afterEach(() => vi.restoreAllMocks());

  it("không bật pinnable: không có hàng ghim, thẻ lọc không có nút ghim", () => {
    setup(
      { customViews: [], pinnedFilters: ["name"] },
      { toolbar: { filterPanel: { defaultOpen: true } } },
    );
    expect(pinnedKeys()).toEqual([]);
    expect(screen.queryByRole("button", { name: /^Ghim/ })).toBeNull();
  });

  it("chưa chọn thì theo mặc định; đã chọn thì theo thứ tự ghim, bỏ khóa lạ", () => {
    setup();
    expect(pinnedKeys()).toEqual(["createdAt", "name"]);
  });

  it("đọc danh sách đã lưu; mảng rỗng nghĩa là đã bỏ ghim hết", () => {
    setup({ customViews: [], pinnedFilters: ["qty", "khong_co", "code"] });
    expect(pinnedKeys()).toEqual(["qty", "code"]);
  });

  it("đã bỏ ghim hết thì không bật lại mặc định, toolbarExtra vẫn còn", () => {
    setup(
      { customViews: [], pinnedFilters: [] },
      { toolbarExtra: <span>Nguồn phiếu</span> },
    );
    expect(pinnedKeys()).toEqual([]);
    expect(screen.getByText("Nguồn phiếu")).toBeInTheDocument();
  });

  it.each([
    ["máy tính", V2StandardTableDesktop],
    ["điện thoại", V2StandardTableMobile],
  ])("%s: ghi chú nằm ngoài hàng bộ lọc ghim", (_, Component) => {
    mockViewport(Component === V2StandardTableMobile);
    setup(
      null,
      { toolbarNote: <p>Tổng đã loại 2 dòng</p> },
      Component as typeof V2StandardTableDesktop,
    );
    const row = screen.getByTestId("pinned-filter-name").parentElement!;
    expect(screen.getByText("Tổng đã loại 2 dòng")).toBeInTheDocument();
    expect(row).not.toHaveTextContent("Tổng đã loại");
  });

  it("ghim và bỏ ghim trong Cài đặt bảng: hiện ngay và lưu lại", async () => {
    const { storage } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Bộ lọc" }));
    const drawer = screen.getByRole("dialog", { name: /^Bộ lọc/ });
    fireEvent.click(
      within(drawer).getByRole("button", {
        name: "Ghim ra ngoài danh sách: Mã",
      }),
    );
    expect(pinnedKeys()).toEqual(["createdAt", "name", "code"]);
    fireEvent.click(
      within(drawer).getByRole("button", { name: "Bỏ ghim: Tên" }),
    );
    expect(pinnedKeys()).toEqual(["createdAt", "code"]);
    await waitFor(() =>
      expect(storage.save).toHaveBeenLastCalledWith(
        "t-test",
        expect.objectContaining({ pinnedFilters: ["createdAt", "code"] }),
      ),
    );
  });

  it("trọn tháng hiện tên tháng; bấm x gỡ đúng điều kiện đó", () => {
    setup(null, {
      initialQuery: {
        columnFilters: { name: ["Alpha"] },
        dateRanges: { createdAt: { from: "2026-12-01", to: "2026-12-31" } },
      },
    });
    const period = screen.getByTestId("pinned-filter-createdAt");
    const name = screen.getByTestId("pinned-filter-name");
    expect(period).toHaveTextContent("Tháng 12/2026");
    expect(name).toHaveTextContent("Alpha");
    fireEvent.click(
      within(period).getByRole("button", { name: "Gỡ bộ lọc: Ngày" }),
    );
    expect(period).toHaveTextContent("Tất cả");
    expect(period).toHaveAttribute("data-active", "false");
    expect(name).toHaveTextContent("Alpha");
  });

  it.each([
    ["máy tính", V2StandardTableDesktop],
    ["điện thoại", V2StandardTableMobile],
  ])(
    "%s: bộ lọc ngày đang áp dụng mà chưa ghim vẫn hiện, gỡ thì mất, không đổi danh sách ghim",
    (_, Component) => {
      mockViewport(Component === V2StandardTableMobile);
      const { storage } = setup(
        { customViews: [], pinnedFilters: ["name"] },
        {
          initialQuery: {
            columnFilters: { code: ["HD-002"] },
            dateRanges: { createdAt: { from: "2026-12-01" } },
          },
        },
        Component as typeof V2StandardTableDesktop,
      );
      expect(pinnedKeys()).toEqual(["createdAt", "name"]);
      fireEvent.click(
        within(screen.getByTestId("pinned-filter-createdAt")).getByRole(
          "button",
          { name: "Gỡ bộ lọc: Ngày" },
        ),
      );
      expect(pinnedKeys()).toEqual(["name"]);
      expect(storage.save).not.toHaveBeenCalledWith(
        "t-test",
        expect.objectContaining({
          pinnedFilters: expect.arrayContaining(["createdAt"]),
        }),
      );
    },
  );

  it("chọn giá trị trong popup rồi Áp dụng thì bảng lọc ngay", async () => {
    setup({ customViews: [], pinnedFilters: ["code"] });
    const pinned = screen.getByTestId("pinned-filter-code");
    fireEvent.click(within(pinned).getByRole("button"));
    fireEvent.click(
      await screen.findByText("HD-002", { selector: "label *, label, span" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Áp dụng" }));
    await waitFor(() => expect(pinned).toHaveTextContent("HD-002"));
    expect(demoFetchOptions).toHaveBeenCalled();
  });

  it("điện thoại: có hàng ghim và nút ghim trong bảng Tìm kiếm & Bộ lọc", () => {
    mockViewport(true);
    setup(
      null,
      {
        toolbar: {
          search: {},
          filterPanel: { pinnable: true, defaultPinnedKeys: ["name"] },
        },
      },
      V2StandardTableMobile,
    );
    expect(pinnedKeys()).toEqual(["name"]);
    fireEvent.click(screen.getByTestId("v2-table-mobile-search-filter-btn"));
    fireEvent.click(screen.getByRole("button", { name: "Bỏ ghim: Tên" }));
    expect(pinnedKeys()).toEqual([]);
  });

  it("có từ khóa thì hiện chip; bấm x chỉ xóa từ khóa, bộ lọc còn nguyên", () => {
    setup(null, {
      initialQuery: { search: "30A", columnFilters: { name: ["Alpha"] } },
    });
    const chip = screen.getByTestId("pinned-search");
    expect(chip).toHaveTextContent('Từ khóa:"30A"');
    fireEvent.click(within(chip).getByRole("button", { name: "Xóa từ khóa" }));
    expect(screen.queryByTestId("pinned-search")).toBeNull();
    expect(screen.getByTestId("pinned-filter-name")).toHaveTextContent("Alpha");
  });

  it("popup lọc gửi từ khóa của bảng cho nguồn gợi ý", async () => {
    setup(
      { customViews: [], pinnedFilters: ["code"] },
      { initialQuery: { search: "30A" } },
    );
    fireEvent.click(
      within(screen.getByTestId("pinned-filter-code")).getByRole("button"),
    );
    await waitFor(() =>
      expect(demoFetchOptions).toHaveBeenCalledWith(
        expect.objectContaining({ columnKey: "code", tableSearch: "30A" }),
      ),
    );
  });
});
