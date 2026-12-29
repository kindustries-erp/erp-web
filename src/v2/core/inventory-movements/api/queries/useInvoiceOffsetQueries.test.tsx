import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { InvoiceItemLinkApi } from "../../domain/invoiceStock";
import { createInventoryMovementsKeys } from "../inventoryMovementsKeys";
import {
  useInvoiceOffsetCandidatesQuery,
  useInvoiceOnlyItemsQuery,
} from "./useInvoiceOffsetQueries";

const keys = createInventoryMovementsKeys(["test-offsets"]);

function wrap() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
}

const makeApi = (overrides: Partial<InvoiceItemLinkApi>) =>
  overrides as InvoiceItemLinkApi;

describe("useInvoiceOffsetCandidatesQuery", () => {
  it("nạp dòng phiếu nhập bù được theo dòng hóa đơn và mã hàng thực", async () => {
    const rows = [{ receiptLineId: "r1" }];
    const offsetCandidates = vi.fn().mockResolvedValue(rows);
    const { result } = renderHook(
      () =>
        useInvoiceOffsetCandidatesQuery({
          api: makeApi({ offsetCandidates }),
          keys,
          invoiceItemId: "line-1",
          itemCode: "PT01",
          enabled: true,
        }),
      { wrapper: wrap() },
    );
    await waitFor(() => expect(result.current.data).toEqual(rows));
    expect(offsetCandidates).toHaveBeenCalledWith("line-1", "PT01");
  });

  it("chưa chọn mã hàng thì không gọi API", () => {
    const offsetCandidates = vi.fn();
    renderHook(
      () =>
        useInvoiceOffsetCandidatesQuery({
          api: makeApi({ offsetCandidates }),
          keys,
          invoiceItemId: "line-1",
          itemCode: "",
          enabled: true,
        }),
      { wrapper: wrap() },
    );
    expect(offsetCandidates).not.toHaveBeenCalled();
  });
});

describe("useInvoiceOnlyItemsQuery", () => {
  it("chỉ nạp món chỉ có trên hóa đơn khi được bật", async () => {
    const items = [{ itemCode: "HD-1" }];
    const invoiceOnlyItems = vi.fn().mockResolvedValue(items);
    const api = makeApi({ invoiceOnlyItems });
    const off = renderHook(
      () => useInvoiceOnlyItemsQuery({ api, keys, enabled: false }),
      { wrapper: wrap() },
    );
    expect(off.result.current.data).toBeUndefined();
    expect(invoiceOnlyItems).not.toHaveBeenCalled();
    const on = renderHook(
      () => useInvoiceOnlyItemsQuery({ api, keys, enabled: true }),
      { wrapper: wrap() },
    );
    await waitFor(() => expect(on.result.current.data).toEqual(items));
  });
});
