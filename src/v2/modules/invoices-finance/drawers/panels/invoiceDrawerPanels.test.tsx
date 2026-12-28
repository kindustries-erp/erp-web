import * as React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import "@/v2/core/invoices";
import type { InvoiceRow } from "@/v2/core/invoices";
import type { JournalEntry } from "@/v2/core/journal-entries";
import { postingRulesV2Api, type PostingRule } from "@/v2/core/posting-rules";
import { invoiceDrawerApi } from "../../api/invoiceDrawerApi";
import { InvoiceAccountingPanel } from "./InvoiceAccountingPanel";
import { InvoicePartnerInvoicesPanel } from "./InvoicePartnerInvoicesPanel";
import { InvoicePartnerLinesPanel } from "./InvoicePartnerLinesPanel";
import { openInvoiceDocument } from "./openInvoiceDocument";

vi.mock("../../api/invoiceDrawerApi", () => ({
  invoiceDrawerApi: {
    journalEntry: vi.fn(),
    partnerInvoices: vi.fn(),
    partnerLines: vi.fn(),
  },
}));
vi.mock("./openInvoiceDocument", () => ({ openInvoiceDocument: vi.fn() }));

const api = vi.mocked(invoiceDrawerApi);
const accountingInvoice = {
  id: "i1",
  direction: "IN",
  categoryCode: "PARTS",
} as InvoiceRow;
const partsRule = {
  id: "r1",
  scope: "INVOICE",
  direction: "IN",
  classificationCode: "PARTS",
  isActive: true,
  lines: [
    { side: "DEBIT", accountSource: "FIXED", accountCode: "1561" },
    { side: "CREDIT", accountSource: "FIXED", accountCode: "331" },
  ],
} as unknown as PostingRule;

const renderPanel = (panel: React.ReactNode) =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      {panel}
    </QueryClientProvider>,
  );

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(postingRulesV2Api, "listAll").mockResolvedValue([partsRule]);
});

describe("InvoiceAccountingPanel", () => {
  it("hiện từng dòng Nợ/Có và tổng", async () => {
    api.journalEntry.mockResolvedValue({
      id: "j1",
      entryNo: "BT-01",
      entryDate: "2026-12-01",
      status: "POSTED",
      lines: [
        { id: "l1", accountCode: "131", debit: 1100, credit: 0 },
        { id: "l2", accountCode: "511", debit: 0, credit: 1000 },
        { id: "l3", accountCode: "3331", debit: 0, credit: 100 },
      ],
    } as unknown as JournalEntry);
    renderPanel(<InvoiceAccountingPanel invoice={accountingInvoice} />);
    expect(await screen.findByText("BT-01")).toBeInTheDocument();
    expect(screen.getByText("131")).toBeInTheDocument();
    // dòng 131, tổng Nợ, tổng Có
    expect(screen.getAllByText("1.100")).toHaveLength(3);
    expect(screen.queryByTestId("classification-accounts")).toBeNull();
  });

  it("chưa có bút toán thì báo trống kèm tài khoản dự kiến; thiếu quyền thì báo riêng", async () => {
    api.journalEntry.mockResolvedValue(null);
    const { unmount } = renderPanel(
      <InvoiceAccountingPanel invoice={accountingInvoice} />,
    );
    expect(
      await screen.findByText("Hóa đơn chưa có bút toán"),
    ).toBeInTheDocument();
    const expected = await screen.findByTestId("classification-accounts");
    expect(expected).toHaveTextContent("1561");
    expect(expected).toHaveTextContent("331");
    unmount();

    api.journalEntry.mockRejectedValue({ response: { status: 403 } });
    renderPanel(<InvoiceAccountingPanel invoice={accountingInvoice} />);
    expect(
      await screen.findByText("Bạn không có quyền xem bút toán"),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("classification-accounts")).toBeNull();
  });
});

describe("InvoicePartnerInvoicesPanel", () => {
  const invoice = { id: "i1", direction: "IN", taxCode: "0101" } as InvoiceRow;

  it("đánh dấu hóa đơn đang xem và mở hóa đơn khác khi bấm số", async () => {
    api.partnerInvoices.mockResolvedValue({
      items: [
        { id: "i1", invoiceNo: "1", serialNo: "C26", totalAmount: 10 },
        {
          id: "i2",
          invoiceNo: "2",
          serialNo: "C26",
          totalAmount: 7000,
          taxInvoiceStatus: 4,
        },
      ],
      pagination: { page: 1, pageSize: 20, total: 2, totalPages: 1 },
      summaries: {},
    } as unknown as Awaited<
      ReturnType<typeof invoiceDrawerApi.partnerInvoices>
    >);
    renderPanel(<InvoicePartnerInvoicesPanel invoice={invoice} />);
    expect(await screen.findByText("Đang xem")).toBeInTheDocument();
    expect(screen.getAllByText("7.000")[0]).toHaveClass("line-through");
    fireEvent.click(screen.getByRole("button", { name: "C26 - 2" }));
    expect(openInvoiceDocument).toHaveBeenCalledWith("i2");
  });

  it("không có mã số thuế thì không gọi API", async () => {
    renderPanel(
      <InvoicePartnerInvoicesPanel invoice={{ ...invoice, taxCode: "" }} />,
    );
    expect(screen.getByText(/không có mã số thuế/)).toBeInTheDocument();
    await waitFor(() => expect(api.partnerInvoices).not.toHaveBeenCalled());
  });
});

describe("InvoicePartnerLinesPanel", () => {
  it("tải theo MST và chiều, hiện dòng hàng, tổng từ server và ghi chú", async () => {
    api.partnerLines.mockResolvedValue({
      items: [
        {
          id: "l1",
          invoiceId: "i2",
          invoiceNo: "1474",
          description: "Lốp xe",
          isCounted: true,
          quantity: 2,
          preVatAmount: 1000,
          totalAmount: 1080,
        },
      ],
      pagination: { page: 1, pageSize: 50, total: 120, totalPages: 3 },
      summaries: {
        totalAmount: {
          total: 999999,
          pageSubtotal: 987654,
          cumulative: 987654,
        },
      },
      extraData: {
        excludedLines: { count: 3, invoiceCount: 1, totalAmount: 500 },
        unmatchedInvoices: 0,
      },
    } as unknown as Awaited<ReturnType<typeof invoiceDrawerApi.partnerLines>>);
    renderPanel(
      <InvoicePartnerLinesPanel
        invoice={{ taxCode: "0101", direction: "IN" }}
      />,
    );
    expect(await screen.findByText("Lốp xe")).toBeInTheDocument();
    expect(screen.getByText(/987\.654/)).toBeInTheDocument();
    expect(screen.getByText(/3 dòng của 1 HĐ/)).toBeInTheDocument();
    expect(api.partnerLines).toHaveBeenCalledWith(
      { taxCode: "0101", direction: "IN" },
      expect.objectContaining({
        page: 1,
        pageSize: 50,
        summaryKeys: [
          "quantity",
          "discountAmount",
          "preVatAmount",
          "vatAmount",
          "totalAmount",
        ],
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "1474" }));
    expect(openInvoiceDocument).toHaveBeenCalledWith("i2");
  });

  it("không có mã số thuế thì báo rõ, không gọi API", () => {
    renderPanel(
      <InvoicePartnerLinesPanel invoice={{ taxCode: "", direction: "OUT" }} />,
    );
    expect(screen.getByText(/không có mã số thuế/)).toBeInTheDocument();
    expect(api.partnerLines).not.toHaveBeenCalled();
  });
});
