import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createGoodsReceiptKeys } from "../../../api/goodsReceiptKeys";
import type { GoodsReceiptFormLine } from "../../../domain/goodsReceiptLine";
import { GoodsReceiptInvoiceOffsets } from "./GoodsReceiptInvoiceOffsets";

const keys = createGoodsReceiptKeys(["test-receipts"]);
const lines = [{ id: "line-1", itemCode: "PT-001" }] as GoodsReceiptFormLine[];
const show = (invoiceOffsets?: (id: string) => Promise<never[]>) =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <GoodsReceiptInvoiceOffsets
        config={{ keys, invoiceOffsets }}
        receiptId="receipt-1"
        lines={lines}
      />
    </QueryClientProvider>,
  );

describe("GoodsReceiptInvoiceOffsets", () => {
  it("hiện hóa đơn đang bù kèm mã hàng và số lượng", async () => {
    const load = vi.fn().mockResolvedValue([
      {
        receiptLineId: "line-1",
        qty: 3,
        invoiceId: "inv-1",
        invoiceNo: "0001234",
        invoiceDate: "2026-12-24",
        sellerName: "Công ty A",
      },
    ]);
    show(load);
    await waitFor(() =>
      expect(screen.getByTestId("goods-receipt-invoice-offsets")).toBeTruthy(),
    );
    expect(load).toHaveBeenCalledWith("receipt-1");
    expect(screen.getByText(/Hóa đơn 0001234/).textContent).toContain(
      "Công ty A · PT-001 bù 3",
    );
  });

  it("không có hóa đơn bù hoặc họ không hỗ trợ thì không hiện", async () => {
    const load = vi.fn().mockResolvedValue([]);
    show(load);
    await waitFor(() => expect(load).toHaveBeenCalled());
    expect(screen.queryByTestId("goods-receipt-invoice-offsets")).toBeNull();
    show();
    expect(screen.queryByTestId("goods-receipt-invoice-offsets")).toBeNull();
  });
});
