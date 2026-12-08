import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createInventoryMovementsKeys } from "../inventoryMovementsKeys";
import type { InventoryMovementsApi } from "../inventoryMovementsApi.type";
import {
  useStockBalancesOverviewQuery,
  useStockVoucherStatsQuery,
} from "./useStockCountsQuery";

const keys = createInventoryMovementsKeys(["test-counts"]);

function wrap() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
}

const makeApi = (overrides: Partial<InventoryMovementsApi>) =>
  overrides as InventoryMovementsApi;

describe("useStockVoucherStatsQuery", () => {
  it("trả số liệu chứng từ từ getVoucherStats", async () => {
    const stats = { total: 3, groups: { type: { ISSUE: 3 } }, metrics: {} };
    const api = makeApi({ getVoucherStats: vi.fn().mockResolvedValue(stats) });
    const { result } = renderHook(
      () => useStockVoucherStatsQuery({ api, keys }),
      { wrapper: wrap() },
    );
    await waitFor(() => expect(result.current).toEqual(stats));
  });
});

describe("useStockBalancesOverviewQuery", () => {
  it("đổi khung stats sang số mã từng tab, tổng tồn và trị giá", async () => {
    const api = makeApi({
      getBalanceStats: vi.fn().mockResolvedValue({
        total: 6,
        groups: { stockState: { ALL: 6, IN_STOCK: 4 } },
        metrics: { qtyOnHand: 95, inventoryValue: 500 },
      }),
    });
    const { result } = renderHook(
      () => useStockBalancesOverviewQuery({ api, keys }),
      { wrapper: wrap() },
    );
    await waitFor(() => expect(result.current.totalQty).toBe(95));
    expect(result.current.totalValue).toBe(500);
    expect(result.current.tabCounts).toEqual({ ALL: 6, IN_STOCK: 4 });
  });
});
