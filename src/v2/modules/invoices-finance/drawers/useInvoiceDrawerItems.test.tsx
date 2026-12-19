import type { ReactNode } from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { InvoiceRow } from "@/v2/core/invoices";
import { financeInvoiceV2Api } from "../api/financeInvoiceV2Api";
import { useInvoiceDrawerItems } from "./useInvoiceDrawerItems";

vi.mock("../api/sampleMode", () => ({ isInvoiceSampleMode: () => false }));
vi.mock("../api/financeInvoiceV2Api", () => ({
  financeInvoiceV2Api: { get: vi.fn() },
}));

const get = vi.mocked(financeInvoiceV2Api.get);
const listRow = { id: "inv-1", direction: "IN" } as InvoiceRow;

const renderItems = (invoice: InvoiceRow | undefined) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return renderHook(() => useInvoiceDrawerItems(invoice), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
};

describe("useInvoiceDrawerItems", () => {
  beforeEach(() => {
    get.mockReset();
  });

  it("hóa đơn đã có items thì không gọi API", () => {
    const { result } = renderItems({ ...listRow, items: [] });
    expect(result.current).toEqual({ items: [] });
    expect(get).not.toHaveBeenCalled();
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
