import * as React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import "@/v2/core/invoices";
import type { InvoiceRow } from "@/v2/core/invoices";
import type { JournalEntry } from "@/v2/core/journal-entries";
import { invoiceDrawerApi } from "../../api/invoiceDrawerApi";
import { InvoiceAccountingPanel } from "./InvoiceAccountingPanel";
import { InvoicePartnerInvoicesPanel } from "./InvoicePartnerInvoicesPanel";
import { openInvoiceDocument } from "./openInvoiceDocument";

vi.mock("../../api/invoiceDrawerApi", () => ({
  invoiceDrawerApi: { journalEntry: vi.fn(), partnerInvoices: vi.fn() },
}));
vi.mock("./openInvoiceDocument", () => ({ openInvoiceDocument: vi.fn() }));

const api = vi.mocked(invoiceDrawerApi);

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

beforeEach(() => vi.resetAllMocks());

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
    renderPanel(<InvoiceAccountingPanel invoiceId="i1" />);
    expect(await screen.findByText("BT-01")).toBeInTheDocument();
    expect(screen.getByText("131")).toBeInTheDocument();
    // dòng 131, tổng Nợ, tổng Có
    expect(screen.getAllByText("1.100")).toHaveLength(3);
  });

  it("chưa có bút toán thì báo trống; thiếu quyền thì báo riêng", async () => {
    api.journalEntry.mockResolvedValue(null);
    const { unmount } = renderPanel(<InvoiceAccountingPanel invoiceId="i1" />);
    expect(
      await screen.findByText("Hóa đơn chưa có bút toán"),
    ).toBeInTheDocument();
    unmount();

    api.journalEntry.mockRejectedValue({ response: { status: 403 } });
    renderPanel(<InvoiceAccountingPanel invoiceId="i1" />);
    expect(
      await screen.findByText("Bạn không có quyền xem bút toán"),
    ).toBeInTheDocument();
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
