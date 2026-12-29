import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { customerExtraData } from "@/v2/core/cases-garage/components/garage-case-customer/mocks/garageCaseCustomer.fixture";
import { grossProfit } from "@/v2/core/cases-garage/components/garage-case-quote/mocks/garageQuote.fixture";
import { attributeDefs } from "@/v2/core/cases-garage/components/garage-case-side-panel/mocks/garageCaseSidePanel.fixture";
import {
  CATEGORIES,
  caseItem,
} from "@/v2/core/cases-garage/components/garage-cases-table/mocks/garageCaseColumns.fixture";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { casesApi } from "../api/casesApi";
import { caseFinancialsApi } from "../api/caseFinancialsApi";
import { GarageCaseDrawerTab } from "../hooks/useGarageCaseOpenParam";
import { CasesGarageDetailDrawer as GarageCaseDetailDrawer } from "./CasesGarageDetailDrawer";
import "../garageCasesPage.locale";
import { stubV2HttpOffline } from "./mocks/stubV2HttpOffline";

vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: vi.fn(),
}));
vi.mock("../api/casesApi", () => ({
  casesApi: {
    detail: vi.fn(),
    customerCases: vi.fn(),
    columnOptions: vi.fn(),
    configOptions: vi.fn(),
    updateConfig: vi.fn(),
  },
}));
vi.mock("../api/caseFinancialsApi", () => ({
  caseFinancialsApi: {
    settlements: vi.fn(),
    linkedInvoices: vi.fn(),
    grossProfit: vi.fn(),
    summary: vi.fn(),
    traceabilityGraph: vi.fn(),
  },
}));

const page = (items: unknown[] = []) => ({
  items: items as never[],
  pagination: {
    page: 1,
    pageSize: 20,
    total: items.length,
    totalPages: 1,
    next: null,
    previous: null,
  },
});

const onClose = vi.fn();
const renderDrawer = (openEdit = false) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <GarageCaseDetailDrawer
        caseId="case-1"
        openTab={GarageCaseDrawerTab.DETAIL}
        openEdit={openEdit}
        onClose={onClose}
      />
    </QueryClientProvider>,
  );
};

const EDIT = /chế độ chỉnh sửa|edit mode/i;
const SAVE = /^(Lưu thay đổi|Save changes)$/;
const CANCEL = /^(Hủy|Cancel)$/;
const CLOSE = /^(Đóng|Close( drawer)?)$/;
const REPORTS = /Không tính vào báo cáo|Excluded from reports/;
const NOTES = /^(Ghi chú|Notes)$/;

const button = (name: RegExp) => screen.getByRole("button", { name });
const MORE = /^(Thông tin khác(?!h)|More details)/;
/** Cờ, ghi chú và thuộc tính nằm trong drawer "Thông tin khác". */
const openMore = async () =>
  fireEvent.click(await screen.findByRole("button", { name: MORE }));
const closeMore = () => fireEvent.click(button(/^(Xong|Done)$/));
const startEdit = async () => {
  fireEvent.click(await screen.findByRole("button", { name: EDIT }));
  await openMore();
  await screen.findByRole("checkbox", { name: REPORTS });
};
const toggleReports = () =>
  fireEvent.click(screen.getByRole("checkbox", { name: REPORTS }));

stubV2HttpOffline();

describe("GarageCaseDetailDrawer: chế độ sửa", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState(null, "", "/cases-garage?open=case-1");
    vi.mocked(useV2HasPermission).mockReturnValue(true);
    vi.mocked(casesApi.detail).mockImplementation(async (id) => ({
      ...caseItem({ id }),
      customAttributes: {},
      quoteDetail: null,
    }));
    vi.mocked(casesApi.configOptions).mockResolvedValue({
      categories: CATEGORIES,
      attributeDefs: attributeDefs(),
    });
    vi.mocked(casesApi.customerCases).mockResolvedValue({
      ...page([caseItem({ id: "case-9", caseCode: "PDV-KHAC" })]),
      summaries: {},
      extraData: customerExtraData(),
    });
    vi.mocked(casesApi.columnOptions).mockResolvedValue(page() as never);
    vi.mocked(casesApi.updateConfig).mockResolvedValue({} as never);
    vi.mocked(caseFinancialsApi.settlements).mockResolvedValue(page());
    vi.mocked(caseFinancialsApi.linkedInvoices).mockResolvedValue(page());
    vi.mocked(caseFinancialsApi.grossProfit).mockResolvedValue(grossProfit());
  });

  it("không có quyền sửa thì không có nút sửa, openMode=edit cũng không mở form", async () => {
    vi.mocked(useV2HasPermission).mockReturnValue(false);
    window.history.replaceState(null, "", "/x?open=case-1&openMode=edit");
    renderDrawer(true);
    await waitFor(() =>
      expect(window.location.search).not.toContain("openMode"),
    );
    expect(screen.queryByRole("button", { name: EDIT })).toBeNull();
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(useV2HasPermission).toHaveBeenCalledWith({
      collection: "garage",
      action: "update",
    });
  });

  it("lưu chỉ gửi trường đã đổi rồi về chế độ xem", async () => {
    renderDrawer();
    await startEdit();
    expect(button(SAVE)).toBeDisabled();
    toggleReports();
    fireEvent.change(screen.getByRole("textbox", { name: NOTES }), {
      target: { value: "Hẹn thứ sáu" },
    });
    closeMore();
    fireEvent.click(button(SAVE));
    await waitFor(() =>
      expect(screen.queryByRole("button", { name: SAVE })).toBeNull(),
    );
    expect(casesApi.updateConfig).toHaveBeenCalledTimes(1);
    expect(casesApi.updateConfig).toHaveBeenCalledWith("case-1", {
      excludeFromReports: true,
      internalNotes: "Hẹn thứ sáu",
    });
  });

  it("lưu lỗi thì vẫn ở chế độ sửa, giữ nội dung đang gõ", async () => {
    vi.mocked(casesApi.updateConfig).mockRejectedValue(new Error("boom"));
    renderDrawer();
    await startEdit();
    toggleReports();
    closeMore();
    fireEvent.click(button(SAVE));
    await waitFor(() => expect(casesApi.updateConfig).toHaveBeenCalled());
    await waitFor(() => expect(button(SAVE)).toBeEnabled());
    await openMore();
    expect(screen.getByRole("checkbox", { name: REPORTS })).toBeChecked();
  });

  it("Hủy bỏ bản nháp; sửa lại thì về giá trị đang lưu", async () => {
    renderDrawer();
    await startEdit();
    toggleReports();
    closeMore();
    fireEvent.click(button(CANCEL));
    expect(screen.queryByRole("button", { name: SAVE })).toBeNull();
    await startEdit();
    expect(screen.getByRole("checkbox", { name: REPORTS })).not.toBeChecked();
    expect(casesApi.updateConfig).not.toHaveBeenCalled();
  });

  it("đóng khi còn thay đổi phải xác nhận", async () => {
    renderDrawer();
    await startEdit();
    toggleReports();
    closeMore();
    fireEvent.click(button(CLOSE));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(button(/Đóng không lưu|Close without saving/));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("openMode=edit mở thẳng form và bỏ tham số khỏi URL", async () => {
    window.history.replaceState(null, "", "/x?open=case-1&openMode=edit");
    renderDrawer(true);
    await screen.findByRole("button", { name: SAVE });
    expect(window.location.search).toBe("?open=case-1");
  });

  it("chuyển sang phiếu khác khi còn thay đổi: hỏi trước, hủy thì ở lại", async () => {
    renderDrawer();
    await startEdit();
    toggleReports();
    closeMore();
    fireEvent.click(
      screen.getAllByText(/Chi tiết theo khách hàng|Customer details/)[0],
    );
    fireEvent.click((await screen.findAllByText("PDV-KHAC"))[0]);
    const dialog = /Bỏ thay đổi chưa lưu|Discard unsaved changes/;
    expect(await screen.findByText(dialog)).toBeTruthy();
    expect(window.location.search).toBe("?open=case-1");
    fireEvent.click(button(/^(Tiếp tục sửa|Keep editing)$/));
    await waitFor(() => expect(screen.queryByText(dialog)).toBeNull());
    expect(window.location.search).toBe("?open=case-1");
    fireEvent.click(screen.getAllByText("PDV-KHAC")[0]);
    fireEvent.click(
      await screen.findByRole("button", {
        name: /^(Bỏ thay đổi|Discard changes)$/,
      }),
    );
    expect(window.location.search).toContain("open=case-9");
  });
});
