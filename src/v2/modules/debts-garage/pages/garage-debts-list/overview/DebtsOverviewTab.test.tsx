import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { debtsAnalyticsFixture } from "../../../test/debtsGarage.fixtures";

const api = vi.hoisted(() => ({ analytics: vi.fn() }));
vi.mock("../../../api/debtsGarageApi", async (orig) => {
  const actual = await orig<typeof import("../../../api/debtsGarageApi")>();
  return { ...actual, debtsGarageApi: { ...actual.debtsGarageApi, ...api } };
});

import { DebtsOverviewTab } from "./DebtsOverviewTab";

const renderTab = (
  props: Partial<React.ComponentProps<typeof DebtsOverviewTab>> = {},
) => {
  const handlers = {
    onOpenHorizon: vi.fn(),
    onOpenExcess: vi.fn(),
    onOpenGroup: vi.fn(),
  };
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <DebtsOverviewTab groupBy="vehicle" {...handlers} {...props} />
    </QueryClientProvider>,
  );
  return handlers;
};

describe("DebtsOverviewTab", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.analytics.mockResolvedValue(debtsAnalyticsFixture);
  });

  it("gọi analytics theo cách gộp và hiện thẻ tổng", async () => {
    renderTab({ groupBy: "customer" });
    expect(await screen.findByText("40.000.000 đ")).toBeInTheDocument();
    expect(api.analytics).toHaveBeenCalledWith("customer");
  });

  it("bấm thẻ mốc mở drawer mốc; bấm dòng top mở nhóm đúng chiều", async () => {
    const h = renderTab();
    await screen.findByText("40.000.000 đ");
    fireEvent.click(screen.getByTestId("debt-horizon-overdue31To60"));
    expect(h.onOpenHorizon).toHaveBeenCalledWith("overdue31To60");
    fireEvent.click(screen.getByText("30A12345"));
    expect(h.onOpenGroup).toHaveBeenCalledWith(
      "RECEIVABLE",
      debtsAnalyticsFixture.topReceivableCustomers[0],
    );
  });

  it("bấm thẻ thu dư mở danh sách", async () => {
    const h = renderTab();
    await screen.findByText("40.000.000 đ");
    fireEvent.click(screen.getByTestId("debt-excess-over-collected"));
    expect(h.onOpenExcess).toHaveBeenCalledWith("over-collected");
  });

  it("API cũ chưa trả số thu/chi vượt thì ẩn cả hàng", async () => {
    api.analytics.mockResolvedValue({
      ...debtsAnalyticsFixture,
      summary: {
        ...debtsAnalyticsFixture.summary,
        overCollected: undefined,
        overPaid: undefined,
        supplierExcess: undefined,
      },
    });
    renderTab();
    await screen.findByText("40.000.000 đ");
    expect(screen.queryByTestId("debt-excess-grid")).not.toBeInTheDocument();
  });

  it("lỗi tải thì báo", async () => {
    api.analytics.mockRejectedValue(new Error("x"));
    renderTab();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Không tải được dữ liệu công nợ",
    );
  });
});
