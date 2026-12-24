import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { InvoiceDebtsPage } from "../../pages/InvoiceDebtsPage";

const api = vi.hoisted(() => ({
  list: vi.fn(),
  options: vi.fn(),
  partnerDebt: vi.fn(),
  partnerInvoices: vi.fn(),
}));

vi.mock("../../api/invoiceDebtsApi", () => ({ invoiceDebtsV2Api: api }));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => true,
}));

const pagination = (total: number) => ({
  page: 1,
  pageSize: 20,
  total,
  totalPages: 1,
  next: null,
  previous: null,
});

const renderPage = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <div className="h-[800px]">
        <InvoiceDebtsPage />
      </div>
    </QueryClientProvider>,
  );
};

describe("InvoiceDebtsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.list.mockResolvedValue({
      items: [
        {
          id: "0101",
          taxCode: "0101",
          partnerName: "Công ty Mẫu",
          invoiceCount: 2,
          totalAmount: 2000,
          paidAmount: 500,
          balanceAmount: 1500,
          maxAgingDays: 12,
          lastInvoiceDate: "2026-09-29",
        },
      ],
      pagination: pagination(1),
      summaries: {},
    });
    api.partnerDebt.mockResolvedValue({
      asOf: "2026-12-24",
      totals: { invoiceCount: 0, invoiced: 0, collected: 0, remaining: 0 },
      aging: { aging0_30: 0, aging31_60: 0, aging61_90: 0, agingOver90: 0 },
      notes: {
        unmatchedReduction: { count: 0, amount: 0 },
        overCollected: { count: 0, amount: 0 },
        inactiveInvoices: { count: 0, amount: 0 },
        offsetImbalance: 0,
      },
      months: [],
    });
    api.partnerInvoices.mockResolvedValue({
      items: [
        {
          id: "inv-1",
          serialNo: "C26T",
          invoiceNo: "000123",
          invoiceDate: "2026-09-29T00:00:00",
          totalAmount: 2000,
          remainingAmount: 1500,
        },
      ],
      pagination: pagination(1),
    });
  });

  it("mở tab Phải thu và tải công nợ khách hàng", async () => {
    renderPage();
    expect(await screen.findAllByText("Công ty Mẫu")).not.toHaveLength(0);
    await waitFor(() =>
      expect(api.list).toHaveBeenCalledWith(expect.anything(), "CUSTOMER"),
    );
  });

  it("bấm tên đối tác mở drawer chi tiết với hóa đơn của đối tác", async () => {
    renderPage();
    fireEvent.click((await screen.findAllByText("Công ty Mẫu"))[0]);
    expect(await screen.findByTestId("partner-debt-drawer")).toBeTruthy();
    expect(await screen.findByText("C26T - 000123")).toBeTruthy();
    expect(api.partnerDebt).toHaveBeenCalledWith({
      taxCode: "0101",
      partnerType: "CUSTOMER",
    });
    expect(api.partnerInvoices).toHaveBeenCalledWith(
      { taxCode: "0101", partnerType: "CUSTOMER" },
      1,
      20,
    );
  });
});
