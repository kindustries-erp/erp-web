import type * as React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  financialSummary,
  settlement,
} from "@/v2/core/cases-garage/components/garage-case-financials/mocks/garageCaseFinancials.fixture";
import { customerExtraData } from "@/v2/core/cases-garage/components/garage-case-customer/mocks/garageCaseCustomer.fixture";
import { grossProfit } from "@/v2/core/cases-garage/components/garage-case-quote/mocks/garageQuote.fixture";
import {
  CATEGORIES,
  caseItem,
} from "@/v2/core/cases-garage/components/garage-cases-table/mocks/garageCaseColumns.fixture";
import { attributeDefs } from "@/v2/core/cases-garage/components/garage-case-side-panel/mocks/garageCaseSidePanel.fixture";
import { casesApi } from "../api/casesApi";
import { caseFinancialsApi } from "../api/caseFinancialsApi";
import { GarageCaseDrawerTab } from "../hooks/useGarageCaseOpenParam";
import { CasesGarageDetailDrawer as GarageCaseDetailDrawer } from "./CasesGarageDetailDrawer";
import "../garageCasesPage.locale";
import type { V2DocumentTraceabilityProps } from "@/v2/shared/components/organisms/v2-document-traceability";

vi.mock("../api/casesApi", () => ({
  casesApi: {
    detail: vi.fn(),
    customerCases: vi.fn(),
    columnOptions: vi.fn(),
    configOptions: vi.fn(),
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

vi.mock(
  "@/v2/shared/components/organisms/v2-document-traceability",
  async (importOriginal) => ({
    ...(await importOriginal<object>()),
    // Sơ đồ có test riêng ở shared; ở đây chỉ cần biết dữ liệu và hàm mở được truyền vào.
    V2DocumentTraceability: ({
      graphData,
      editMode,
      onOpenDocument,
    }: V2DocumentTraceabilityProps) => (
      <div data-testid="graph" data-edit={String(Boolean(editMode))}>
        {graphData?.nodes.map((node) => (
          <button key={node.id} onClick={() => onOpenDocument?.(node)}>
            {node.docNo}
          </button>
        ))}
      </div>
    ),
  }),
);

const page = (total: number) => ({
  items: [],
  pagination: {
    page: 1,
    pageSize: 20,
    total,
    totalPages: 1,
    next: null,
    previous: null,
  },
});

const renderDrawer = (
  openTab = GarageCaseDrawerTab.DETAIL,
  caseId = "case-1",
) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const element = (id: string) => (
    <QueryClientProvider client={client}>
      <GarageCaseDetailDrawer caseId={id} openTab={openTab} onClose={vi.fn()} />
    </QueryClientProvider>
  );
  const view = render(element(caseId));
  return { showCase: (id: string) => view.rerender(element(id)) };
};

describe("GarageCaseDetailDrawer", () => {
  beforeEach(() => {
    vi.mocked(casesApi.detail)
      .mockReset()
      .mockImplementation(async (id) => ({
        ...caseItem({ id, caseCode: `PDV-${id}` }),
        customAttributes: {} as never,
        quoteDetail: null,
      }));
    vi.mocked(casesApi.configOptions).mockReset().mockResolvedValue({
      categories: CATEGORIES,
      attributeDefs: attributeDefs(),
    });
    vi.mocked(casesApi.customerCases)
      .mockReset()
      .mockResolvedValue({
        ...page(12),
        summaries: {},
        extraData: { customer: { caseCount: 12 } as never, debt: {} as never },
      });
    vi.mocked(caseFinancialsApi.grossProfit)
      .mockReset()
      .mockResolvedValue(grossProfit());
    vi.mocked(caseFinancialsApi.summary)
      .mockReset()
      .mockResolvedValue(financialSummary());
    vi.mocked(caseFinancialsApi.traceabilityGraph)
      .mockReset()
      .mockResolvedValue({
        rootId: "case-1",
        nodes: [{ id: "bank-1", docType: "BANK_TXN", docNo: "FT123-NODE" }],
      } as never);
    vi.mocked(caseFinancialsApi.settlements)
      .mockReset()
      .mockResolvedValue(page(2));
    vi.mocked(caseFinancialsApi.linkedInvoices)
      .mockReset()
      .mockResolvedValue(page(1));
  });

  it("tải phiếu, số chứng từ và số phiếu của khách", async () => {
    renderDrawer();
    await screen.findByText(/: PDV-case-1$/);
    expect(casesApi.detail).toHaveBeenCalledWith("case-1");
    expect(casesApi.customerCases).toHaveBeenCalledWith("case-1", {
      page: 1,
      pageSize: 1,
    });
    await waitFor(() => {
      expect(screen.getByText("12")).toBeTruthy();
      expect(screen.getAllByText("3").length).toBeGreaterThan(0);
    });
  });

  it("tab Chi tiết hiện hợp nhất thông tin phiếu, báo giá, hạng mục và cơ cấu chi phí", async () => {
    renderDrawer();
    await screen.findByTestId("garage-case-entry-view");
    await screen.findByTestId("garage-quote-cost");
    expect(caseFinancialsApi.grossProfit).toHaveBeenCalledWith("case-1");
  });

  it("đổi sang phiếu khác thì tải lại đúng phiếu", async () => {
    const { showCase } = renderDrawer();
    await screen.findByText(/: PDV-case-1$/);
    showCase("case-2");
    await screen.findByText(/: PDV-case-2$/);
    expect(casesApi.detail).toHaveBeenLastCalledWith("case-2");
  });

  it("tab Chi tiết chưa tải tóm tắt tài chính và sơ đồ", async () => {
    renderDrawer();
    await screen.findByTestId("garage-case-entry-view");
    expect(caseFinancialsApi.summary).not.toHaveBeenCalled();
    expect(caseFinancialsApi.traceabilityGraph).not.toHaveBeenCalled();
  });

  it("mở tab Tài chính: hiện số, xem tóm tắt một khoản thu rồi đóng", async () => {
    vi.mocked(caseFinancialsApi.settlements).mockResolvedValue({
      ...page(1),
      items: [settlement()],
    });
    renderDrawer(GarageCaseDrawerTab.FINANCIALS);
    await screen.findByTestId("garage-case-financials");
    expect(caseFinancialsApi.summary).toHaveBeenCalledWith("case-1");
    fireEvent.click(
      screen.getByRole("button", { name: /Xem tóm tắt|View summary/ }),
    );
    expect(
      screen.getByTestId("garage-case-document-summary"),
    ).toHaveTextContent("0123456789");
  });

  it("sơ đồ chỉ xem; bấm nút giao dịch thì hiện tóm tắt, không phát sự kiện mở màn V1", async () => {
    vi.mocked(caseFinancialsApi.settlements).mockResolvedValue({
      ...page(1),
      items: [settlement()],
    });
    const openedElsewhere = vi.fn();
    window.addEventListener("open_erp_document", openedElsewhere);
    renderDrawer();
    await screen.findByTestId("garage-case-entry-view");
    fireEvent.click(
      screen.getAllByText(/Chứng từ liên kết|Linked documents/)[0],
    );
    fireEvent.click(await screen.findByText("FT123-NODE"));
    window.removeEventListener("open_erp_document", openedElsewhere);
    expect(screen.getByTestId("graph").dataset.edit).toBe("false");
    expect(
      screen.getByTestId("garage-case-document-summary"),
    ).toHaveTextContent("0123456789");
    expect(openedElsewhere).not.toHaveBeenCalled();
  });

  it("tab Khách hàng: thẻ công nợ và bảng phiếu cùng khách, có dòng tổng từ API", async () => {
    vi.mocked(casesApi.customerCases).mockResolvedValue({
      ...page(1),
      items: [caseItem({ id: "case-9", caseCode: "PDV-KHAC" })],
      summaries: {},
      extraData: customerExtraData(),
    });
    renderDrawer();
    await screen.findByTestId("garage-case-entry-view");
    expect(casesApi.customerCases).toHaveBeenCalledTimes(1);
    fireEvent.click(
      screen.getAllByText(/Chi tiết theo khách hàng|Customer details/)[0],
    );
    await screen.findByTestId("garage-customer-debt");
    expect(screen.getAllByText("PDV-KHAC").length).toBeGreaterThan(0);
    expect(casesApi.customerCases).toHaveBeenLastCalledWith(
      "case-1",
      expect.objectContaining({
        page: 1,
        summary_keys: expect.stringContaining("paidAmount"),
      }),
    );
  });

  it("tab Lịch sử: hiện các mốc và số mốc trên nhãn tab", async () => {
    vi.mocked(caseFinancialsApi.settlements).mockResolvedValue({
      ...page(1),
      items: [settlement()],
    });
    renderDrawer();
    await screen.findByTestId("garage-case-entry-view");
    fireEvent.click(screen.getAllByText(/Lịch sử & đồng bộ|History & sync/)[0]);
    const box = await screen.findByTestId("garage-case-history");
    expect(box).toHaveTextContent(/Cập nhật gần nhất trên ERP|Last updated/);
    expect(box).toHaveTextContent("FT123");
    expect(box).not.toHaveTextContent(/Đồng bộ dữ liệu KGara/);
  });

  it("tab Chi tiết dùng 2-column với cột phải gồm Thông tin chung, Thuộc tính mặc định, Hiệu quả kinh doanh và thu gọn/mở rộng được", async () => {
    vi.mocked(casesApi.detail).mockResolvedValue({
      ...caseItem({ dataWarnings: ["COST_MISSING"] }),
      customAttributes: { area: "south" },
      quoteDetail: null,
    });
    renderDrawer();
    const left = await screen.findByTestId("garage-case-entry-view");
    const right = await screen.findByTestId("drawer-desktop-right-panel");
    await waitFor(() => expect(right).toHaveTextContent("Miền Nam"));
    await waitFor(() => expect(right).toHaveTextContent("44.4%"));
    expect(right).toHaveTextContent(/Thông tin chung|General information/);
    expect(right).toHaveTextContent(/Thuộc tính mặc định|Default attributes/);
    expect(right).toHaveTextContent(/Hiệu quả kinh doanh|Business performance/);
    expect(right).toHaveTextContent(/Thiếu chi phí hàng|Missing goods cost/);
    expect(right).toHaveTextContent("Sửa chữa chung");
    expect(within(right).queryByRole("textbox")).toBeNull();

    expect(left).not.toHaveTextContent(/Thông tin chung|General information/);
    expect(left).not.toHaveTextContent(
      /Thuộc tính mặc định|Default attributes/,
    );
    // Bố cục cố định: Tổng kết nằm ở cột phải, cột trái chỉ còn ô nhập và bảng Hạng mục.
    expect(left).not.toHaveTextContent(
      /Tổng kết & cơ cấu chi phí|Quote summary & cost structure/,
    );
    expect(right).toHaveTextContent(
      /Tổng kết & cơ cấu chi phí|Quote summary & cost structure/,
    );

    expect(right).toHaveAttribute("aria-hidden", "false");
    fireEvent.click(
      screen.getByRole("button", {
        name: /Thu gọn cột thông tin phải|Collapse right panel/i,
      }),
    );
    expect(right).toHaveAttribute("aria-hidden", "true");
    fireEvent.click(
      screen.getByRole("button", {
        name: /Mở rộng cột thông tin phải|Expand right panel/i,
      }),
    );
    expect(right).toHaveAttribute("aria-hidden", "false");
  });

  it("cột phải ở chế độ Tài chính bỏ khối thuộc tính", async () => {
    renderDrawer(GarageCaseDrawerTab.FINANCIALS);
    const side = await screen.findByTestId("drawer-desktop-right-panel");
    await waitFor(() => expect(side).toHaveTextContent("44.4%"));
    expect(side).toHaveTextContent(/Thông tin chung|General information/);
    expect(side).not.toHaveTextContent(
      /Thuộc tính mặc định|Default attributes|Miền Nam/,
    );
  });

  it("không tải được phiếu thì hiện lỗi", async () => {
    vi.mocked(casesApi.detail).mockRejectedValue(new Error("boom"));
    renderDrawer();
    await screen.findByText(/boom|Không tải được|Could not load/);
  });
});
