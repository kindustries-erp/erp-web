import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { createInitialQuery } from "@/v2/shared/components/organisms/v2-standard-table";
import { currentV2Month } from "@/v2/shared/utils/v2MonthFilter";
import { v2MonthRange } from "@/v2/shared/utils/v2Period";
import { buildInvoiceColumns } from "@/v2/core/invoices";
import { INVOICE_DEFAULT_PINNED_FILTERS } from "./InvoiceShapePage.constants";
import { useInvoiceLinesTabs } from "./useInvoiceLinesTabs";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn(), post: vi.fn() },
  V2_API_BASE_URL: "",
}));

const t = (key: string, fallback?: unknown) =>
  typeof fallback === "string" ? fallback : key;
const openDetail = vi.fn();
const setup = () => {
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const state = { t, openDetail, branchOptions: [], branchMap: new Map() };
  return {
    wrapper,
    tabs: renderHook(() => useInvoiceLinesTabs(state as never), { wrapper })
      .result.current,
  };
};
const listCall = (path: string) =>
  vi.mocked(v2HttpClient.get).mock.calls.find(([url]) => url === path)?.[1];

describe("useInvoiceLinesTabs", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState(null, "", "/invoices-finance?tab=in");
    vi.mocked(v2HttpClient.get).mockResolvedValue({
      data: { items: [], pagination: { total: 0 }, summaries: {} },
    });
  });

  it("bốn tab gộp vào chip mua vào và bán ra", () => {
    const { tabs } = setup();
    expect(tabs.map((tab) => [tab.key, tab.groupWith])).toEqual([
      ["in-lines", "in"],
      ["in-items", "in"],
      ["out-lines", "out"],
      ["out-items", "out"],
    ]);
  });

  it("bộ lọc ghim sẵn đều là cột lọc được của bảng", () => {
    const { tabs } = setup();
    const pinned = tabs.map((tab) => {
      if (tab.kind !== "list") throw new Error("phải là tab bảng");
      const keys = tab.table.toolbar?.filterPanel?.defaultPinnedKeys ?? [];
      const columns = tab.table.columns as { key: string; filter?: unknown }[];
      for (const key of keys)
        expect(columns.find((c) => c.key === key)?.filter).toBeDefined();
      return keys;
    });
    expect(pinned).toEqual([
      ["periodDate", "taxInvoiceStatus"],
      ["periodDate"],
      ["periodDate", "taxInvoiceStatus"],
      ["periodDate"],
    ]);
  });

  it("mọi cách xem mở ra với Kỳ tháng này, 20 dòng; URL có bộ lọc thì giữ nguyên", () => {
    window.history.replaceState(
      null,
      "",
      "/invoices-finance?tab=in&out-items.q=lop",
    );
    const queries = setup().tabs.map((tab) =>
      tab.kind === "list" ? tab.initialQuery : null,
    );
    const thisMonth = {
      pageSize: 20,
      dateRanges: { periodDate: v2MonthRange(currentV2Month()) },
    };
    expect(queries).toEqual([
      thisMonth,
      thisMonth,
      thisMonth,
      { pageSize: 20 },
    ]);
  });

  it.each(["IN", "OUT"] as const)(
    "bảng theo hóa đơn %s: bộ lọc ghim sẵn đều lọc được ở mọi chế độ xem",
    (direction) => {
      for (const view of ["overview", "audit", "tax"] as const) {
        const columns = buildInvoiceColumns(view, openDetail, direction);
        for (const key of INVOICE_DEFAULT_PINNED_FILTERS.invoices)
          expect(columns.find((c) => c.key === key)?.filter).toBeDefined();
      }
    },
  );

  it("bảng theo dòng lấy mọi đối tác, đúng chiều và bộ lọc nhanh trên URL", async () => {
    window.history.replaceState(
      null,
      "",
      "/invoices-finance?tab=out-lines&out-lines.status=discount",
    );
    const { tabs, wrapper } = setup();
    const tab = tabs[2];
    if (tab.kind !== "list") throw new Error("phải là tab bảng");
    renderHook(() => tab.useData(createInitialQuery({})), { wrapper });
    await waitFor(() =>
      expect(listCall("/api/v2/invoices/lines")).toBeDefined(),
    );
    expect(listCall("/api/v2/invoices/lines")?.params).toMatchObject({
      direction: "OUT",
      partner_tax_code: undefined,
      column_filters: '{"lineGroup":["DISCOUNT"]}',
    });
    tab.table.onRowClick?.({ invoiceId: "i9" } as never);
    expect(openDetail).toHaveBeenCalledWith("i9");
  });

  it("bảng theo mặt hàng gọi API đã gom", async () => {
    const { tabs, wrapper } = setup();
    const tab = tabs[1];
    if (tab.kind !== "list") throw new Error("phải là tab bảng");
    renderHook(() => tab.useData(createInitialQuery({})), { wrapper });
    await waitFor(() =>
      expect(listCall("/api/v2/invoices/lines/items")?.params).toMatchObject({
        direction: "IN",
      }),
    );
  });
});
