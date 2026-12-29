import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { V2PageTabsContext } from "@/v2/shared/components/molecules/v2-tab-panel";
import { garageProcurementOrdersConfig } from "../garage-procurement-orders/garageProcurementOrders.config";
import { garageProcurementRequestsConfig } from "./garageProcurementRequests.config";
import { GarageProcurementOverview } from "./GarageProcurementOverview";

vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => true,
}));

const selectTab = vi.fn();
const list = vi.spyOn(garageProcurementOrdersConfig.api, "list");
const requestList = vi.spyOn(garageProcurementRequestsConfig.api, "list");

const renderOverview = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <V2PageTabsContext.Provider
        value={{ activeTab: "overview", slots: {}, selectTab }}
      >
        <GarageProcurementOverview
          requestStats={{
            total: 9,
            byStatus: { PENDING_APPROVAL: 99, DRAFT: 5 },
            byOrderingStatus: {},
            awaitingMyApproval: 2,
            estimatedTotal: 0,
          }}
        />
      </V2PageTabsContext.Provider>
    </QueryClientProvider>,
  );

describe("GarageProcurementOverview", () => {
  beforeEach(() => {
    selectTab.mockReset();
    requestList
      .mockReset()
      .mockResolvedValue({ items: [], total: 4, summaries: undefined });
    list.mockReset().mockImplementation(async (query) => ({
      items: [],
      total: query.columnFilters?.fulfillmentStatus ? 3 : 7,
      summaries: undefined,
    }));
  });

  it("đếm đề nghị chờ duyệt và đơn đã phát hành còn dở, không tính đơn nháp hay đã hủy", async () => {
    renderOverview();
    const card = (key: string) => within(screen.getByTestId(`overview-${key}`));
    expect(await card("pending").findByText("4")).toBeInTheDocument();
    expect(requestList.mock.calls[0][0]).toMatchObject({
      status: "PENDING_APPROVAL",
      pageSize: 1,
    });
    expect(
      card("pending").getByText("Trong đó chờ tôi duyệt: 2"),
    ).toBeInTheDocument();
    expect(await card("receiving").findByText("3")).toBeInTheDocument();
    expect(await card("paying").findByText("7")).toBeInTheDocument();
    const queries = list.mock.calls.map(([query]) => query);
    expect(queries).toHaveLength(2);
    for (const query of queries) {
      expect(query.status).toBe("ISSUED");
      expect(query.pageSize).toBe(1);
    }
    expect(queries.map((q) => q.columnFilters)).toEqual(
      expect.arrayContaining([
        { fulfillmentStatus: ["NONE", "PARTIAL"] },
        { paymentStatus: ["UNPAID", "PARTIAL"] },
      ]),
    );
  });

  it("nút trên thẻ chuyển sang tab danh sách tương ứng", () => {
    renderOverview();
    fireEvent.click(
      within(screen.getByTestId("overview-pending")).getByRole("button"),
    );
    expect(selectTab).toHaveBeenLastCalledWith("requests");
    fireEvent.click(
      within(screen.getByTestId("overview-receiving")).getByRole("button"),
    );
    expect(selectTab).toHaveBeenLastCalledWith("orders");
  });
});
