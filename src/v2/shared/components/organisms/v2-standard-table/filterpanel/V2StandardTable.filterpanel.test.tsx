import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { V2StandardTableDesktop } from "../desktop/V2StandardTable.desktop";
import {
  demoFetchOptions,
  memoryStorage,
  mockViewport,
  renderTable,
} from "../mocks/V2StandardTable.fixture";
import type { V2TableToolbarConfig } from "../V2StandardTable.type";

const withPanel = (
  filterPanel: V2TableToolbarConfig["filterPanel"] = {},
  extra: Partial<V2TableToolbarConfig> = {},
): V2TableToolbarConfig => ({ filterPanel, ...extra });

const panel = () => screen.queryByRole("dialog", { name: /^Bộ lọc/ });

const rowTitles = (p: HTMLElement) =>
  Array.from(p.querySelectorAll('[id^="filter-card-"][data-active]')).map(
    (row) => row.querySelector("button")?.textContent,
  );
const summaryOf = (p: HTMLElement, key: string) =>
  p.querySelector(`#filter-card-${key} [data-testid="filter-row-summary"]`)
    ?.textContent;

describe("V2StandardTable filter panel", () => {
  beforeEach(() => {
    mockViewport(false);
    vi.mocked(demoFetchOptions).mockClear();
  });
  afterEach(() => vi.restoreAllMocks());

  it("không cấu hình filterPanel thì không có panel", () => {
    renderTable(V2StandardTableDesktop, {
      toolbar: { onFilterToggle: vi.fn() },
    });
    fireEvent.click(screen.getByRole("button", { name: "Bộ lọc" }));
    expect(panel()).toBeNull();
  });

  it("nút Lọc mở panel, ✕ đóng panel, vẫn gọi onFilterToggle", () => {
    const onFilterToggle = vi.fn();
    renderTable(V2StandardTableDesktop, {
      toolbar: withPanel({}, { onFilterToggle }),
    });
    expect(panel()).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Bộ lọc" }));
    expect(panel()).toBeInTheDocument();
    expect(onFilterToggle).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Đóng bộ lọc" }));
    expect(panel()).toBeNull();
  });

  it("defaultOpen mở sẵn; controlled thì theo prop và báo onOpenChange", () => {
    const onOpenChange = vi.fn();
    const { unmount } = renderTable(V2StandardTableDesktop, {
      toolbar: withPanel({ defaultOpen: true }),
    });
    expect(panel()).toBeInTheDocument();
    unmount();
    renderTable(V2StandardTableDesktop, {
      toolbar: withPanel({ open: false, onOpenChange }),
    });
    fireEvent.click(screen.getByRole("button", { name: "Bộ lọc" }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(panel()).toBeNull();
  });

  it("liệt kê cột theo thứ tự bảng, không nhóm theo kiểu; tìm cột thu hẹp danh sách", () => {
    renderTable(V2StandardTableDesktop, {
      toolbar: withPanel({ defaultOpen: true }),
    });
    const p = panel() as HTMLElement;
    expect(rowTitles(p)).toEqual(["Mã", "Tên", "Số lượng", "Ngày"]);
    expect(within(p).queryByText("Văn bản")).toBeNull();
    fireEvent.change(within(p).getByLabelText("Tìm cột cần lọc..."), {
      target: { value: "ngày" },
    });
    expect(rowTitles(p)).toEqual(["Ngày"]);
    fireEvent.change(within(p).getByLabelText("Tìm cột cần lọc..."), {
      target: { value: "zzz" },
    });
    expect(within(p).getByText("Không có cột phù hợp")).toBeInTheDocument();
  });

  it("người dùng đổi thứ tự cột thì danh sách lọc đổi theo", () => {
    renderTable(V2StandardTableDesktop, {
      preferencesStorage: memoryStorage({
        order: ["createdAt", "code", "name", "qty"],
        visibility: {},
        sizing: {},
      }),
      toolbar: withPanel({ defaultOpen: true }),
    });
    expect(rowTitles(panel() as HTMLElement)).toEqual([
      "Ngày",
      "Mã",
      "Tên",
      "Số lượng",
    ]);
  });

  it("chỉ card đang mở mới gọi fetchOptions, mở card khác thì đóng card cũ", async () => {
    renderTable(V2StandardTableDesktop, {
      toolbar: withPanel({ defaultOpen: true }),
    });
    expect(demoFetchOptions).not.toHaveBeenCalled();
    const p = panel() as HTMLElement;
    fireEvent.click(within(p).getByRole("button", { name: /^Mã/ }));
    await waitFor(() => expect(demoFetchOptions).toHaveBeenCalled());
    const calls = vi.mocked(demoFetchOptions).mock.calls;
    expect(calls.every(([params]) => params.columnKey === "code")).toBe(true);
    fireEvent.click(within(p).getByRole("button", { name: /^Tên/ }));
    expect(within(p).getByRole("button", { name: /^Mã/ })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(within(p).getByRole("button", { name: /^Tên/ })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("lọc trong dòng: giá trị hiện ngay trên dòng, gỡ được, chỉ ghi lên bảng khi bấm Áp dụng", async () => {
    const onQueryChange = vi.fn();
    renderTable(V2StandardTableDesktop, {
      onQueryChange,
      toolbar: withPanel({ defaultOpen: true }),
    });
    const p = panel() as HTMLElement;
    fireEvent.click(within(p).getByRole("button", { name: /^Mã/ }));
    const option = await within(p).findByText("HD-001");
    fireEvent.click(option);
    await waitFor(() =>
      expect(within(p).getByTestId("filter-drawer-count")).toHaveTextContent(
        "(1)",
      ),
    );
    expect(summaryOf(p, "code")).toBe("HD-001");
    expect(onQueryChange).not.toHaveBeenCalled();

    fireEvent.click(within(p).getByRole("button", { name: "Gỡ bộ lọc: Mã" }));
    await waitFor(() => expect(summaryOf(p, "code")).toBe(""));

    fireEvent.click(option);
    await waitFor(() => expect(summaryOf(p, "code")).toBe("HD-001"));
    fireEvent.click(within(p).getByRole("button", { name: "Áp dụng" }));
    await waitFor(() =>
      expect(onQueryChange).toHaveBeenLastCalledWith(
        expect.objectContaining({ columnFilters: { code: ["HD-001"] } }),
      ),
    );
    expect(
      screen.getByRole("button", { name: "Xóa bộ lọc (1)" }),
    ).toBeInTheDocument();
  });

  it("nút xóa tất cả trong header panel reset mọi lọc", async () => {
    renderTable(V2StandardTableDesktop, {
      initialQuery: {
        pageSize: 20,
        columnFilters: { code: ["HD-001"], name: ["Alpha"] },
      },
      toolbar: withPanel({ defaultOpen: true }),
    });
    const p = panel() as HTMLElement;
    expect(within(p).getByTestId("filter-drawer-count")).toHaveTextContent(
      "(2)",
    );
    fireEvent.click(within(p).getByRole("button", { name: "Xóa tất cả" }));
    await waitFor(() =>
      expect(within(p).queryByTestId("filter-drawer-count")).toBeNull(),
    );
  });

  it("sắp xếp trên dòng: chỉ một cột, không mở dòng, bảng đổi khi bấm Áp dụng, Xóa tất cả giữ nguyên", async () => {
    const onQueryChange = vi.fn();
    renderTable(V2StandardTableDesktop, {
      onQueryChange,
      initialQuery: { pageSize: 20, columnFilters: { code: ["HD-001"] } },
      toolbar: withPanel({ defaultOpen: true }),
    });
    const p = panel() as HTMLElement;
    const sortBtn = (label: string) =>
      within(p).getByRole("button", {
        name: new RegExp(`^Sắp xếp: ${label}`),
      });
    fireEvent.click(sortBtn("Ngày"));
    fireEvent.click(sortBtn("Số lượng"));
    fireEvent.click(sortBtn("Số lượng"));
    expect(sortBtn("Ngày")).toHaveAccessibleName("Sắp xếp: Ngày");
    expect(sortBtn("Số lượng")).toHaveAccessibleName(
      "Sắp xếp: Số lượng (Lớn → nhỏ)",
    );
    expect(p.querySelector('[aria-expanded="true"]')).toBeNull();
    expect(onQueryChange).not.toHaveBeenCalled();

    fireEvent.click(within(p).getByRole("button", { name: "Xóa tất cả" }));
    fireEvent.click(within(p).getByRole("button", { name: "Áp dụng" }));
    await waitFor(() =>
      expect(onQueryChange).toHaveBeenLastCalledWith(
        expect.objectContaining({
          columnFilters: {},
          sorts: [{ columnKey: "qty", direction: "desc" }],
        }),
      ),
    );
    fireEvent.click(screen.getByRole("button", { name: "Bộ lọc" }));
    expect(
      within(panel() as HTMLElement).getByRole("button", {
        name: "Sắp xếp: Số lượng (Lớn → nhỏ)",
      }),
    ).toBeInTheDocument();
  });

  it("extraContent hiện trên danh sách cột", () => {
    renderTable(V2StandardTableDesktop, {
      toolbar: withPanel({
        defaultOpen: true,
        extraContent: <div>Bộ lọc kỳ</div>,
      }),
    });
    expect(screen.getByText("Bộ lọc kỳ")).toBeInTheDocument();
  });
});

describe("V2StandardTable filter drawer", () => {
  beforeEach(() => mockViewport(false));
  afterEach(() => vi.restoreAllMocks());

  it("chưa có bộ lọc đã lưu thì không hiện hàng Đã lưu; nút Lưu bộ lọc khóa khi chưa có điều kiện", () => {
    renderTable(V2StandardTableDesktop, {
      toolbar: withPanel({ defaultOpen: true }),
    });
    const p = panel() as HTMLElement;
    expect(within(p).queryByText("Đã lưu")).toBeNull();
    expect(
      within(p).getByRole("button", { name: "Lưu bộ lọc" }),
    ).toBeDisabled();
  });

  it("nút Xóa tất cả bộ lọc bị vô hiệu khi chưa có điều kiện", () => {
    renderTable(V2StandardTableDesktop, {
      toolbar: withPanel({ defaultOpen: true }),
    });
    const p = panel() as HTMLElement;
    expect(
      within(p).getByRole("button", { name: "Xóa tất cả" }),
    ).toBeDisabled();
  });

  it("chỉ có 2 tab Bộ lọc và Chế độ xem; đổi tab thì đổi tiêu đề", () => {
    renderTable(V2StandardTableDesktop, {
      toolbar: withPanel(
        { defaultOpen: true },
        {
          tableSettings: true,
          viewModes: {
            items: [
              {
                key: "overview",
                label: "Tổng quan",
                columns: { order: [], visibility: {} },
              },
            ],
            activeKey: "overview",
            onSelect: vi.fn(),
          },
        },
      ),
    });
    const p = panel() as HTMLElement;
    expect(within(p).getAllByRole("tab")).toHaveLength(2);
    expect(within(p).getByRole("tab", { name: /Bộ lọc/ })).toBeInTheDocument();
    expect(
      within(p).getByRole("tab", { name: "Chế độ xem" }),
    ).toBeInTheDocument();
    fireEvent.click(within(p).getByRole("tab", { name: "Chế độ xem" }));
    expect(
      screen.getByRole("dialog", { name: /^Chế độ xem/ }),
    ).toBeInTheDocument();
  });

  it("tạo chế độ xem mới từ tab Chế độ xem lưu thành công và đặt active", () => {
    renderTable(V2StandardTableDesktop, {
      toolbar: withPanel(
        { defaultOpen: true },
        {
          tableSettings: true,
          viewModes: {
            items: [
              {
                key: "overview",
                label: "Tổng quan",
                columns: { order: [], visibility: {} },
              },
            ],
            activeKey: "overview",
            onSelect: vi.fn(),
          },
        },
      ),
    });
    const p = panel() as HTMLElement;
    fireEvent.click(within(p).getByRole("tab", { name: "Chế độ xem" }));
    fireEvent.click(within(p).getByRole("button", { name: "Lưu chế độ xem" }));
    fireEvent.change(within(p).getByPlaceholderText("Nhập tên chế độ xem"), {
      target: { value: "View riêng" },
    });
    fireEvent.click(within(p).getByRole("button", { name: "Lưu chế độ xem" }));
    expect(within(p).queryByPlaceholderText("Nhập tên chế độ xem")).toBeNull();
    expect(screen.getAllByText("View riêng").length).toBeGreaterThan(0);
  });
});
