import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, within } from "@testing-library/react";
import type { V2FilterGroup } from "@/v2/shared/components/molecules/v2-view-mode-combobox";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { V2StandardTableDesktop } from "../desktop/V2StandardTable.desktop";
import { V2StandardTableMobile } from "../mobile/V2StandardTable.mobile";
import { mockViewport, renderTable } from "../mocks/V2StandardTable.fixture";

const MONTH = { createdAt: { from: "2026-12-01", to: "2026-12-31" } };

const setup = (
  initialQuery: Partial<V2TableQuery>,
  { filterGroup, isMobile = false }: SetupOptions = {},
) => {
  mockViewport(isMobile);
  const onQueryChange = vi.fn();
  renderTable(isMobile ? V2StandardTableMobile : V2StandardTableDesktop, {
    items: [],
    total: 0,
    mode: "server",
    emptyLabel: "Không có phiếu nào",
    initialQuery,
    onQueryChange,
    toolbar: { filterGroup },
  });
  return { onQueryChange };
};
interface SetupOptions {
  filterGroup?: V2FilterGroup;
  isMobile?: boolean;
}

const notice = () => screen.queryByTestId("v2-table-empty-notice");
const buttons = () =>
  within(notice()!)
    .getAllByRole("button")
    .map((el) => el.textContent)
    .filter((text) => /^(Xóa|Bỏ)/.test(text ?? ""));
const press = (name: string) =>
  fireEvent.click(within(notice()!).getByRole("button", { name }));

describe("V2TableEmptyNotice", () => {
  afterEach(() => vi.restoreAllMocks());

  it("không có điều kiện nào: giữ nguyên chữ của trang", () => {
    setup({});
    expect(notice()).toBeNull();
    expect(screen.getByText("Không có phiếu nào")).toBeInTheDocument();
  });

  it.each([false, true])(
    "liệt kê đủ từ khóa, kỳ và bộ lọc cột (mobile=%s)",
    (isMobile) => {
      setup(
        {
          search: "30A",
          columnFilters: { name: ["Alpha"] },
          dateRanges: MONTH,
        },
        { isMobile },
      );
      expect(notice()).toHaveTextContent('"30A"');
      expect(notice()).toHaveTextContent("Tháng 12/2026");
      expect(notice()).toHaveTextContent("Alpha");
      expect(buttons()).toEqual([
        "Xóa từ khóa",
        "Bỏ lọc Ngày",
        "Bỏ tất cả bộ lọc",
      ]);
    },
  );

  it("Xóa từ khóa: chỉ mất từ khóa", () => {
    const { onQueryChange } = setup({ search: "30A", dateRanges: MONTH });
    press("Xóa từ khóa");
    expect(onQueryChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: undefined, dateRanges: MONTH }),
    );
    expect(notice()).not.toHaveTextContent("30A");
  });

  it("Bỏ lọc kỳ: từ khóa và bộ lọc khác còn nguyên", () => {
    const { onQueryChange } = setup({
      search: "30A",
      columnFilters: { name: ["Alpha"] },
      dateRanges: MONTH,
    });
    press("Bỏ lọc Ngày");
    expect(onQueryChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        search: "30A",
        columnFilters: { name: ["Alpha"] },
        dateRanges: {},
      }),
    );
  });

  it("Bỏ tất cả bộ lọc: giữ lại từ khóa", () => {
    const { onQueryChange } = setup({
      search: "30A",
      columnFilters: { name: ["Alpha"], code: ["HD-001"] },
    });
    press("Bỏ tất cả bộ lọc");
    expect(onQueryChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: "30A", columnFilters: {} }),
    );
    expect(buttons()).toEqual(["Xóa từ khóa"]);
  });

  it("chỉ có từ khóa và kỳ: không hiện hai nút cùng tác dụng", () => {
    setup({ search: "30A", dateRanges: MONTH });
    expect(buttons()).toEqual(["Xóa từ khóa", "Bỏ lọc Ngày"]);
  });

  it("nhóm lọc nhanh khác mặc định cũng là điều kiện, gỡ về mặc định", () => {
    const onChange = vi.fn();
    setup(
      { columnFilters: { name: ["Alpha"] } },
      {
        filterGroup: {
          title: "Trạng thái",
          items: [
            { key: "all", label: "Tất cả" },
            { key: "quote", label: "Báo giá" },
          ],
          activeKey: "quote",
          onChange,
        },
      },
    );
    expect(notice()).toHaveTextContent("Báo giá");
    expect(buttons()).toEqual(["Bỏ các bộ lọc cột"]);
    press("Gỡ bộ lọc: Trạng thái");
    expect(onChange).toHaveBeenCalledWith("all");
  });

  it("nhóm không có mục tất cả: không coi là điều kiện", () => {
    setup(
      {},
      {
        filterGroup: {
          items: [
            { key: "in", label: "Thu" },
            { key: "out", label: "Chi" },
          ],
          activeKey: "out",
          onChange: vi.fn(),
        },
      },
    );
    expect(notice()).toBeNull();
    expect(screen.getByText("Không có phiếu nào")).toBeInTheDocument();
  });
});
