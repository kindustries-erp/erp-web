import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { V2StandardTableDesktop } from "../../desktop/V2StandardTable.desktop";
import { mockViewport, renderTable } from "../../mocks/V2StandardTable.fixture";
import type { V2ViewPresetStorage } from "../../toolbar/V2StandardTable.toolbar.type";

const storage = (): V2ViewPresetStorage => ({
  load: () => ({
    customViews: [],
    customFilters: [
      { key: "p1", label: "Chỉ HD-001", query: { cf: '{"code":["HD-001"]}' } },
      { key: "p2", label: "Chỉ HD-002", query: { cf: '{"code":["HD-002"]}' } },
    ],
  }),
  save: vi.fn(),
  clear: vi.fn(),
});

const drawer = () => screen.getByRole("dialog", { name: /^Bộ lọc/ });

const renderDrawer = () => {
  const onQueryChange = vi.fn();
  renderTable(V2StandardTableDesktop, {
    onQueryChange,
    viewPresetStorage: storage(),
    toolbar: { filterPanel: { defaultOpen: true } },
  });
  return onQueryChange;
};

const lastFilters = (fn: ReturnType<typeof vi.fn>) =>
  fn.mock.calls[fn.mock.calls.length - 1]?.[0].columnFilters;

describe("Bộ lọc đã lưu trong drawer", () => {
  beforeEach(() => mockViewport(false));
  afterEach(() => vi.restoreAllMocks());

  it("chọn bộ lọc đã lưu rồi bấm Áp dụng thì bộ lọc đó vẫn còn", async () => {
    const onQueryChange = renderDrawer();
    fireEvent.click(
      within(drawer()).getByRole("button", { name: "Chỉ HD-001" }),
    );
    await waitFor(() =>
      expect(lastFilters(onQueryChange)).toEqual({ code: ["HD-001"] }),
    );
    fireEvent.click(within(drawer()).getByRole("button", { name: "Áp dụng" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(lastFilters(onQueryChange)).toEqual({ code: ["HD-001"] });
  });

  it("dòng chưa mở vẫn hiện nhãn của giá trị, không hiện mã", async () => {
    renderTable(V2StandardTableDesktop, {
      fetchOptions: async () => ({
        items: [{ value: "DRAFT", label: "Nháp" }],
        total: 1,
        next: null,
      }),
      initialQuery: { pageSize: 20, columnFilters: { name: ["DRAFT"] } },
      toolbar: { filterPanel: { defaultOpen: true } },
    });
    await waitFor(() =>
      expect(drawer().querySelector("#filter-card-name")).toHaveTextContent(
        "Nháp",
      ),
    );
    expect(within(drawer()).queryByText("DRAFT")).toBeNull();
  });

  it("lưu bộ lọc kèm chiều sắp xếp đang chọn trong drawer", async () => {
    const store = storage();
    renderTable(V2StandardTableDesktop, {
      viewPresetStorage: store,
      initialQuery: { pageSize: 20, columnFilters: { code: ["HD-003"] } },
      toolbar: { filterPanel: { defaultOpen: true } },
    });
    const d = within(drawer());
    fireEvent.click(d.getByRole("button", { name: "Sắp xếp: Số lượng" }));
    fireEvent.click(d.getByRole("button", { name: "Lưu bộ lọc" }));
    fireEvent.change(d.getByPlaceholderText("Nhập tên bộ lọc"), {
      target: { value: "Kèm sắp xếp" },
    });
    fireEvent.click(d.getByRole("button", { name: "Lưu" }));
    await waitFor(() =>
      expect(store.save).toHaveBeenLastCalledWith(
        expect.anything(),
        expect.objectContaining({
          customFilters: expect.arrayContaining([
            expect.objectContaining({
              label: "Kèm sắp xếp",
              query: expect.objectContaining({ sort: "qty" }),
            }),
          ]),
        }),
      ),
    );
  });

  it("bấm lại bộ lọc đang chọn thì bỏ lọc cả bảng lẫn drawer", async () => {
    const onQueryChange = renderDrawer();
    const chip = () =>
      within(drawer()).getByRole("button", { name: "Chỉ HD-002" });
    fireEvent.click(chip());
    await waitFor(() => expect(chip()).toHaveAttribute("aria-pressed", "true"));
    expect(screen.getByTestId("filter-drawer-count")).toHaveTextContent("(1)");
    fireEvent.click(chip());
    await waitFor(() => expect(lastFilters(onQueryChange)).toEqual({}));
    expect(screen.queryByTestId("filter-drawer-count")).toBeNull();
  });

  it("lưu điều kiện đang dựng thành bộ lọc mới, áp dụng luôn", async () => {
    const onQueryChange = renderDrawer();
    const d = within(drawer());
    fireEvent.click(d.getByRole("button", { name: "Tên" }));
    fireEvent.click(await d.findByText("HD-001"));
    await waitFor(() =>
      expect(d.getByRole("button", { name: "Lưu bộ lọc" })).toBeEnabled(),
    );
    fireEvent.click(d.getByRole("button", { name: "Lưu bộ lọc" }));
    fireEvent.change(d.getByPlaceholderText("Nhập tên bộ lọc"), {
      target: { value: "Theo tên" },
    });
    fireEvent.click(d.getByRole("button", { name: "Lưu" }));
    await waitFor(() =>
      expect(d.getByRole("button", { name: "Theo tên" })).toHaveAttribute(
        "aria-pressed",
        "true",
      ),
    );
    expect(lastFilters(onQueryChange)).toEqual({ name: ["HD-001"] });
  });

  it("menu có Sửa và Xóa cho từng bộ lọc; Xóa phải qua hộp xác nhận", async () => {
    renderDrawer();
    fireEvent.click(
      within(drawer()).getByRole("button", {
        name: "Sửa hoặc xóa bộ lọc đã lưu",
      }),
    );
    expect(await screen.findAllByText("Sửa bộ lọc")).toHaveLength(2);
    fireEvent.click(screen.getAllByText("Xóa bộ lọc")[0]);
    expect(
      await screen.findByText("Bạn chắc chắn muốn xóa bộ lọc này?"),
    ).toBeInTheDocument();
  });
});
