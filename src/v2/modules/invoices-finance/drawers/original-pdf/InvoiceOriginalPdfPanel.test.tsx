import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { InvoiceRow } from "@/v2/core/invoices";

const api = vi.hoisted(() => ({
  getLookupInfo: vi.fn(),
  download: vi.fn(),
  upload: vi.fn(),
}));
vi.mock("../../api/invoiceOriginalPdfApi", () => ({
  invoiceOriginalPdfApi: api,
}));

import { InvoiceOriginalPdfPanel } from "./InvoiceOriginalPdfPanel";

const invoice = {
  id: "inv-1",
  direction: "OUT",
  pdfSource: "failed",
  pdfError: "Thiếu mã tra cứu",
  pdfFileKey: null,
} as unknown as InvoiceRow;

function renderPanel(active: boolean, canEdit = true) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  render(
    <InvoiceOriginalPdfPanel
      invoice={invoice}
      active={active}
      canEdit={canEdit}
    />,
    { wrapper },
  );
}

describe("InvoiceOriginalPdfPanel", () => {
  beforeEach(() => Object.values(api).forEach((fn) => fn.mockReset()));

  it("tab chưa mở: dùng trạng thái của dòng, không gọi tra cứu", () => {
    renderPanel(false);
    expect(screen.getByText("Thiếu mã tra cứu")).toBeInTheDocument();
    expect(api.getLookupInfo).not.toHaveBeenCalled();
  });

  it("tab mở: hiện tra cứu mới nhất và tải lại theo id", async () => {
    api.getLookupInfo.mockResolvedValue({
      invoiceId: "inv-1",
      invoiceNo: "1853",
      providerCode: "VIETTEL",
      providerName: "Viettel S-Invoice",
      msttcgp: null,
      lookupCode: null,
      lookupUrl: null,
      hints: [],
      pdfSource: "provider_original",
      pdfFileKey: "invoices/pdf/inv-1.pdf",
      pdfError: null,
      hasXml: true,
    });
    api.download.mockResolvedValue({ success: true });
    renderPanel(true);
    expect(await screen.findByText("Viettel S-Invoice")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Tải lại PDF gốc/ }));
    await waitFor(() => expect(api.download).toHaveBeenCalledWith("inv-1"));
  });
});
