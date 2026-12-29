import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { V2InvoiceSelectionModal } from "./V2InvoiceSelectionModal";
import { invoiceLinkApi } from "@/v2/core/invoices/api/linkSources/invoiceLinkApi";
import type { InvoiceLinkDto } from "@/v2/core/invoices/api/linkSources/linkSourceDto";

vi.mock("@/v2/core/invoices/api/linkSources/invoiceLinkApi", () => ({
  invoiceLinkApi: { list: vi.fn() },
}));

const invoice = (
  id: string,
  invoiceNo: string,
  direction: "IN" | "OUT",
): InvoiceLinkDto => ({
  id,
  direction,
  invoiceNo,
  serialNo: "C26T",
  invoiceDate: "2026-12-01",
  partnerName: `Đối tác ${invoiceNo}`,
  totalAmount: 1_100_000,
});

const renderModal = (
  props: Partial<React.ComponentProps<typeof V2InvoiceSelectionModal>>,
) =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <V2InvoiceSelectionModal
        open
        onClose={vi.fn()}
        onSelect={vi.fn()}
        {...props}
      />
    </QueryClientProvider>,
  );

describe("V2InvoiceSelectionModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(invoiceLinkApi.list).mockResolvedValue({
      items: [invoice("a", "0000001", "OUT"), invoice("b", "0000002", "IN")],
      total: 2,
      page: 1,
      pageSize: 20,
      totalPages: 1,
    });
  });

  it("hiện hóa đơn cả hai chiều và trả hóa đơn được chọn", async () => {
    const onSelect = vi.fn();
    const onClose = vi.fn();
    renderModal({ onSelect, onClose });
    expect(await screen.findByText("C26T 0000001")).toBeInTheDocument();
    expect(screen.getByText("Đầu ra")).toBeInTheDocument();
    expect(screen.getByText("Đầu vào")).toBeInTheDocument();
    expect(screen.getAllByText("1.100.000")).toHaveLength(2);
    fireEvent.click(screen.getAllByRole("button", { name: "Chọn" })[1]);
    expect(onSelect).toHaveBeenCalledWith(invoice("b", "0000002", "IN"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("gõ vào ô tìm thì gọi API với từ khóa, từ trang 1", async () => {
    renderModal({});
    await screen.findByText("C26T 0000001");
    fireEvent.change(
      screen.getByPlaceholderText("Tìm số hóa đơn, đối tác, MST"),
      { target: { value: "0300000001" } },
    );
    await waitFor(() =>
      expect(invoiceLinkApi.list).toHaveBeenLastCalledWith(
        expect.objectContaining({ page: 1, search: "0300000001" }),
      ),
    );
  });

  it("hóa đơn đã gắn thì không chọn lại được", async () => {
    const onSelect = vi.fn();
    renderModal({ onSelect, existingInvoiceIds: ["a", "b"] });
    await screen.findByText("C26T 0000001");
    expect(
      screen.queryByRole("button", { name: "Chọn" }),
    ).not.toBeInTheDocument();
    expect(onSelect).not.toHaveBeenCalled();
  });
});
