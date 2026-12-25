import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  caseDetail,
  caseLine,
  grossProfit,
} from "@/v2/core/cases-garage/components/garage-case-quote/mocks/garageQuote.fixture";
import { attributeDefs } from "@/v2/core/cases-garage/components/garage-case-side-panel/mocks/garageCaseSidePanel.fixture";
import { CATEGORIES } from "@/v2/core/cases-garage/components/garage-cases-table/mocks/garageCaseColumns.fixture";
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
    update: vi.fn(),
    addLine: vi.fn(),
    replaceLine: vi.fn(),
    removeLine: vi.fn(),
    revert: vi.fn(),
    revertLine: vi.fn(),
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

const page = () => ({
  items: [],
  pagination: {
    page: 1,
    pageSize: 20,
    total: 0,
    totalPages: 1,
    next: null,
    previous: null,
  },
});

const record = caseDetail({
  id: "case-1",
  requestDescription: "Kèn yếu",
  overriddenFields: ["requestDescription"],
  services: [
    caseLine({ id: "a", overriddenFields: ["quantity"] }),
    caseLine({ id: "b", lineNumber: 2, productName: "Dầu máy" }),
  ],
});

const renderDrawer = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <GarageCaseDetailDrawer
        caseId="case-1"
        openTab={GarageCaseDrawerTab.DETAIL}
        onClose={vi.fn()}
      />
    </QueryClientProvider>,
  );
};

const EDIT = /chế độ chỉnh sửa|edit mode/i;
const SAVE = /^(Lưu thay đổi|Save changes)$/;
const CANCEL = /^(Hủy|Cancel)$/;
const button = (name: RegExp | string) => screen.getByRole("button", { name });
/** Ô ít nhập nằm trong drawer "Thông tin khác". */
const openMore = () => fireEvent.click(button(/^Thông tin khác(?!h)/));
const closeMore = () => fireEvent.click(button("Xong"));
const startEdit = async () => {
  fireEvent.click(await screen.findByRole("button", { name: EDIT }));
  await screen.findByLabelText("Biển số xe");
  openMore();
};

stubV2HttpOffline();

describe("GarageCaseDetailDrawer: nhập liệu", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState(null, "", "/cases-garage?open=case-1");
    vi.mocked(useV2HasPermission).mockReturnValue(true);
    vi.mocked(casesApi.detail).mockResolvedValue(record);
    vi.mocked(casesApi.configOptions).mockResolvedValue({
      categories: CATEGORIES,
      attributeDefs: attributeDefs(),
    });
    vi.mocked(casesApi.customerCases).mockResolvedValue({
      ...page(),
      summaries: {},
      extraData: { customer: { caseCount: 1 } as never, debt: {} as never },
    });
    vi.mocked(casesApi.columnOptions).mockResolvedValue(page() as never);
    for (const fn of [
      casesApi.update,
      casesApi.addLine,
      casesApi.replaceLine,
      casesApi.removeLine,
      casesApi.revert,
      casesApi.revertLine,
      casesApi.updateConfig,
    ])
      vi.mocked(fn).mockResolvedValue({} as never);
    vi.mocked(caseFinancialsApi.settlements).mockResolvedValue(page());
    vi.mocked(caseFinancialsApi.linkedInvoices).mockResolvedValue(page());
    vi.mocked(caseFinancialsApi.grossProfit).mockResolvedValue(grossProfit());
  });

  it("Lưu gửi đủ request: đầu phiếu, xóa, sửa, thêm dòng rồi về chế độ xem", async () => {
    renderDrawer();
    await startEdit();
    fireEvent.change(screen.getByLabelText("Yêu cầu của khách"), {
      target: { value: "Thay kèn" },
    });
    closeMore();
    fireEvent.change(screen.getByLabelText("Tên SP-DV 1"), {
      target: { value: "Lọc dầu xịn" },
    });
    fireEvent.click(button("Xóa dòng 2"));
    fireEvent.click(screen.getByText("Thêm dòng"));
    fireEvent.change(screen.getByLabelText("Tên SP-DV 2"), {
      target: { value: "Công thay kèn" },
    });
    fireEvent.click(screen.getByLabelText("Loại 2"));
    fireEvent.click(button(SAVE));
    await waitFor(() =>
      expect(screen.queryByLabelText("Biển số xe")).toBeNull(),
    );
    expect(casesApi.update).toHaveBeenCalledWith("case-1", {
      requestDescription: "Thay kèn",
    });
    expect(casesApi.removeLine).toHaveBeenCalledWith("case-1", "b");
    expect(casesApi.replaceLine).toHaveBeenCalledWith(
      "case-1",
      "a",
      expect.objectContaining({ productName: "Lọc dầu xịn" }),
    );
    expect(casesApi.addLine).toHaveBeenCalledWith(
      "case-1",
      expect.objectContaining({
        productName: "Công thay kèn",
        productTypeCode: "DV",
      }),
    );
    expect(casesApi.updateConfig).not.toHaveBeenCalled();
  });

  it("Hủy bỏ bản nháp, không gửi gì", async () => {
    renderDrawer();
    await startEdit();
    fireEvent.change(screen.getByLabelText("Yêu cầu của khách"), {
      target: { value: "Thay kèn" },
    });
    closeMore();
    fireEvent.click(button(CANCEL));
    expect(screen.queryByLabelText("Biển số xe")).toBeNull();
    openMore();
    expect(screen.getByText("Kèn yếu")).toBeTruthy();
    expect(casesApi.update).not.toHaveBeenCalled();
  });

  it("không có quyền: không có nút sửa và không có nút về KGara", async () => {
    vi.mocked(useV2HasPermission).mockReturnValue(false);
    renderDrawer();
    await screen.findByTestId("garage-case-entry-view");
    openMore();
    await screen.findByText("Kèn yếu");
    expect(screen.queryByRole("button", { name: EDIT })).toBeNull();
    expect(
      screen.queryByRole("button", { name: /Về giá trị KGara/ }),
    ).toBeNull();
  });

  it("về KGara theo field và theo dòng gọi đúng API", async () => {
    renderDrawer();
    await screen.findByTestId("garage-case-entry-view");
    openMore();
    await screen.findByText("Kèn yếu");
    fireEvent.click(button("Về giá trị KGara: Yêu cầu của khách"));
    await waitFor(() =>
      expect(casesApi.revert).toHaveBeenCalledWith("case-1", [
        "requestDescription",
      ]),
    );
    closeMore();
    fireEvent.click(button("Về giá trị KGara 1"));
    await waitFor(() =>
      expect(casesApi.revertLine).toHaveBeenCalledWith("case-1", "a"),
    );
  });
});
