import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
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
    onOpenMonth: vi.fn(),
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
    expect(
      within(await screen.findByTestId("debt-kpi-grid")).getByText(
        "Còn phải thu",
      ),
    ).toBeInTheDocument();
    expect(await screen.findAllByText("40.000.000 đ")).not.toHaveLength(0);
    expect(api.analytics).toHaveBeenCalledWith("customer");
  });

  it("bấm thẻ mốc mở drawer mốc; bấm dòng top mở nhóm đúng chiều", async () => {
    const h = renderTab();
    await screen.findAllByText("40.000.000 đ");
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
    await screen.findAllByText("40.000.000 đ");
    fireEvent.click(screen.getByTestId("debt-excess-over-collected"));
    expect(h.onOpenExcess).toHaveBeenCalledWith("over-collected");
  });

  it("bấm tháng mở phiếu của tháng; API cũ thiếu số theo tháng thì ẩn bảng", async () => {
    const h = renderTab();
    fireEvent.click(await screen.findByRole("button", { name: "12/2026" }));
    expect(h.onOpenMonth).toHaveBeenCalledWith("2026-12");
    api.analytics.mockResolvedValue({
      ...debtsAnalyticsFixture,
      months: undefined,
    });
    cleanup();
    renderTab();
    await screen.findByText("30A12345");
    expect(screen.queryByTestId("debt-month-table")).not.toBeInTheDocument();
  });

  it("API cũ chưa trả số thu/chi vượt thì ẩn các dòng đó", async () => {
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
    await screen.findAllByText("40.000.000 đ");
    expect(
      screen.queryByTestId("debt-excess-over-paid"),
    ).not.toBeInTheDocument();
  });

  it("lỗi tải thì báo", async () => {
    api.analytics.mockRejectedValue(new Error("x"));
    renderTab();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Không tải được dữ liệu công nợ",
    );
  });
});
