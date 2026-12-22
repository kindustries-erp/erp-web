import type { ReactNode } from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { InvoiceRow } from "@/v2/core/invoices";
import { financeInvoiceV2Api } from "../api/financeInvoiceV2Api";
import { invoiceAdjustmentMatchApi } from "../api/invoiceAdjustmentMatchApi";
import { useInvoiceDrawerItems } from "./useInvoiceDrawerItems";

vi.mock("../api/sampleMode", () => ({ isInvoiceSampleMode: () => false }));
vi.mock("../api/invoiceAdjustmentMatchApi", () => ({
  invoiceAdjustmentMatchApi: { adjustedLines: vi.fn() },
}));
vi.mock("../api/financeInvoiceV2Api", () => ({
  financeInvoiceV2Api: { get: vi.fn() },
}));

const get = vi.mocked(financeInvoiceV2Api.get);
const adjustedLines = vi.mocked(invoiceAdjustmentMatchApi.adjustedLines);
const listRow = { id: "inv-1", direction: "IN" } as InvoiceRow;

const renderItems = (initial: InvoiceRow | undefined) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return renderHook((invoice) => useInvoiceDrawerItems(invoice), {
    initialProps: initial,
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
};

describe("useInvoiceDrawerItems", () => {
  beforeEach(() => {
    get.mockReset();
    adjustedLines.mockReset();
  });

  it("hóa đơn đã có items thì không gọi API", () => {
    const { result } = renderItems({ ...listRow, items: [] });
    expect(result.current).toMatchObject({ items: [] });
    expect(get).not.toHaveBeenCalled();
    expect(adjustedLines).not.toHaveBeenCalled();
  });

  it("có điều chỉnh đã ghép thì tải dòng hàng sau điều chỉnh", async () => {
    const data = { lines: [], unmatched: [] } as never;
    adjustedLines.mockResolvedValue(data);
    const { result, rerender } = renderItems({
      ...listRow,
      items: [],
      adjustmentCount: 1,
    });
    await waitFor(() => expect(result.current.adjusted).toBe(data));
    expect(adjustedLines).toHaveBeenCalledWith("inv-1");
    // Bỏ ghép xong: không hiện lại dòng cũ còn trong cache
    rerender({ ...listRow, items: [], adjustmentCount: 0 });
    expect(result.current.adjusted).toBeUndefined();
  });

  it("tải dòng điều chỉnh lỗi thì báo lỗi riêng, dòng hàng gốc vẫn còn", async () => {
    adjustedLines.mockRejectedValue(new Error("boom"));
    const { result } = renderItems({
      ...listRow,
      items: [],
      adjustmentCount: 1,
    });
    await waitFor(() => expect(result.current.adjustedError).toBeTruthy());
    expect(result.current.items).toEqual([]);
  });

  it("chưa có hóa đơn thì không gọi API", () => {
    renderItems(undefined);
    expect(get).not.toHaveBeenCalled();
  });

  it("mở từ danh sách thì tải chi tiết để lấy dòng hàng", async () => {
    get.mockResolvedValue({ id: "inv-1", items: [{ id: "i1" }] });
    const { result } = renderItems(listRow);
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.items).toHaveLength(1));
    expect(get).toHaveBeenCalledWith("inv-1");
  });

  it("tải lỗi thì trả lỗi, không trả danh sách rỗng", async () => {
    get.mockRejectedValue(new Error("boom"));
    const { result } = renderItems(listRow);
    await waitFor(() => expect(result.current.error).toBeTruthy());
    expect(result.current.items).toBeUndefined();
  });
});
