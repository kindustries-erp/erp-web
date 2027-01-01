import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { V2StandardTableDesktop } from "../desktop/V2StandardTable.desktop";
import {
  mockViewport,
  renderTable,
  type DemoRow,
} from "../mocks/V2StandardTable.fixture";
import { createViewStorage } from "../mocks/V2StandardTable.views.fixture";
import type { V2ViewPresetState } from "../toolbar/V2StandardTable.toolbar.type";
import type {
  V2LeadInfoConfig,
  V2StandardTableProps,
} from "../V2StandardTable.type";
import { getLeadInfoThreshold } from "./V2StandardTable.leadinfo.scroll.hook";

const LEAD: V2LeadInfoConfig<DemoRow> = {
  max: 2,
  defaultKeys: ["code", "name"],
  items: [
    { key: "code", label: "Mã", value: (r) => r.code },
    { key: "name", label: "Tên", value: (r) => r.name },
    { key: "qty", label: "Số lượng", value: (r) => String(r.qty) },
  ],
};

const setup = (
  saved: V2ViewPresetState | null = null,
  overrides: Partial<V2StandardTableProps<DemoRow>> = {},
) => {
  const storage = createViewStorage(saved);
  renderTable(V2StandardTableDesktop, {
    viewPresetStorage: storage,
    leadInfo: LEAD,
    toolbar: { tableSettings: true, filterPanel: { defaultOpen: true } },
    ...overrides,
  });
  return { storage };
};
const firstLead = () => screen.queryAllByTestId("row-lead-info")[0];
const openViews = () => {
  fireEvent.click(screen.getByRole("tab", { name: /Chế độ xem/ }));
  return within(screen.getByTestId("lead-info-section"));
};

describe("getLeadInfoThreshold", () => {
  const columns = [
    { key: "__selection", size: 40 },
    { key: "code", size: 160 },
    { key: "name", size: 100 },
  ];
  it("lấy mép phải của cột đã chọn nằm trái nhất", () => {
    expect(getLeadInfoThreshold(columns, ["name", "code"])).toBe(200);
    expect(getLeadInfoThreshold(columns, ["name"])).toBe(300);
  });
  it("cột đã chọn đều ẩn thì hiện khi bắt đầu cuộn; không chọn thì không hiện", () => {
    expect(getLeadInfoThreshold(columns, ["qty"])).toBe(1);
    expect(getLeadInfoThreshold(columns, [])).toBe(Infinity);
  });
});

describe("khối thông tin nổi bên trái của V2StandardTable", () => {
  beforeEach(() => mockViewport(false));
  afterEach(() => vi.restoreAllMocks());

  it("không cấu hình: không có khối, không có mục chọn", () => {
    setup(null, { leadInfo: undefined });
    expect(firstLead()).toBeUndefined();
    fireEvent.click(screen.getByRole("tab", { name: /Chế độ xem/ }));
    expect(screen.queryByTestId("lead-info-section")).toBeNull();
  });

  it("chưa chọn thì theo mặc định; đã lưu thì bỏ khóa lạ, khóa trùng và phần vượt giới hạn", () => {
    setup();
    expect(firstLead()).toHaveTextContent("HD-001Alpha");
  });

  it("đọc lựa chọn đã lưu", () => {
    setup({
      customViews: [],
      leadInfoKeys: ["qty", "khong_co", "qty", "name", "code"],
    });
    expect(firstLead()).toHaveTextContent(/^10Alpha$/);
  });

  it("mảng rỗng nghĩa là đã tắt, không bật lại mặc định", () => {
    setup({ customViews: [], leadInfoKeys: [] });
    expect(firstLead()).toBeUndefined();
  });

  it("cuộn qua cột đầu tiên thì bật, cuộn về thì tắt", () => {
    setup();
    const scroller = screen
      .getByRole("table")
      .closest<HTMLElement>("[data-lead-visible]")!;
    expect(scroller).toHaveAttribute("data-lead-visible", "false");
    scroller.scrollLeft = 1000;
    fireEvent.scroll(scroller);
    expect(scroller).toHaveAttribute("data-lead-visible", "true");
    scroller.scrollLeft = 0;
    fireEvent.scroll(scroller);
    expect(scroller).toHaveAttribute("data-lead-visible", "false");
  });

  it("đủ số lượng thì khóa ô còn lại; đổi thông tin lưu ngay; về mặc định xóa lựa chọn", async () => {
    const { storage } = setup();
    const section = openViews();
    expect(screen.getByTestId("lead-info-count")).toHaveTextContent("2/2");
    expect(section.getByRole("checkbox", { name: "Số lượng" })).toBeDisabled();
    fireEvent.click(section.getByRole("checkbox", { name: "Mã" }));
    fireEvent.click(section.getByRole("checkbox", { name: "Số lượng" }));
    expect(firstLead()).toHaveTextContent(/^Alpha10$/);
    await waitFor(() =>
      expect(storage.save).toHaveBeenLastCalledWith(
        "t-test",
        expect.objectContaining({ leadInfoKeys: ["name", "qty"] }),
      ),
    );
    fireEvent.click(section.getByRole("button", { name: "Về mặc định" }));
    expect(firstLead()).toHaveTextContent("HD-001Alpha");
    await waitFor(() =>
      expect(storage.save).toHaveBeenLastCalledWith(
        "t-test",
        expect.objectContaining({ leadInfoKeys: undefined }),
      ),
    );
  });

  it("bấm vào khối giống bấm vào dòng", () => {
    const onRowClick = vi.fn();
    setup(null, { onRowClick });
    fireEvent.click(within(firstLead()).getByText("HD-001"));
    expect(onRowClick).toHaveBeenCalledWith(
      expect.objectContaining({ code: "HD-001" }),
    );
  });
});
