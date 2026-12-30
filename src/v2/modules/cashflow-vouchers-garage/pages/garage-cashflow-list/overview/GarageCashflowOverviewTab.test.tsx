import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "../../../garageCashflow.locale";

const api = vi.hoisted(() => ({ dashboard: vi.fn() }));
vi.mock("../../../api/garageCashflowApi", async (orig) => {
  const actual = await orig<typeof import("../../../api/garageCashflowApi")>();
  return {
    ...actual,
    garageCashflowApi: { ...actual.garageCashflowApi, ...api },
  };
});

import { GarageCashflowOverviewTab } from "./GarageCashflowOverviewTab";

const summary = (receiptPaid: number) => ({
  receiptPaid,
  paymentPaid: 1_000_000,
  netPaid: receiptPaid - 1_000_000,
  receiptExpected: 0,
  paymentExpected: 0,
  voucherCount: 8,
});
const months = [{ month: "2026-10", cashIn: 3_000_000, cashOut: 1_000_000 }];
const setup = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <GarageCashflowOverviewTab
        period={{ from: "2026-10-01", to: "2026-10-31" }}
        onPeriodChange={vi.fn()}
      />
    </QueryClientProvider>,
  );

describe("GarageCashflowOverviewTab", () => {
  beforeEach(() => vi.clearAllMocks());

  it("so với tháng trước và có khối 12 tháng", async () => {
    api.dashboard.mockImplementation(async (from: string) =>
      from === "2026-10-01"
        ? { ...summary(3_000_000), months }
        : summary(2_000_000),
    );
    setup();
    expect(
      await screen.findByText("▲ +50% so với 01/09–30/09"),
    ).toBeInTheDocument();
    expect(api.dashboard).toHaveBeenCalledWith("2026-09-01", "2026-09-30");
    expect(
      screen.getAllByText("8 phiếu trong kỳ, không tính phiếu đã hủy"),
    ).not.toHaveLength(0);
    expect(
      screen.getByRole("heading", { name: "Biến động 12 tháng" }),
    ).toBeInTheDocument();
  });

  it("API cũ chưa có số theo tháng thì ẩn biểu đồ", async () => {
    api.dashboard.mockResolvedValue(summary(3_000_000));
    setup();
    expect(await screen.findByText("3.000.000 đ")).toBeInTheDocument();
    expect(screen.queryByTestId("cashflow-month-chart")).toBeNull();
  });

  it("lỗi tải thì báo", async () => {
    api.dashboard.mockRejectedValue(new Error("x"));
    setup();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Không tải được số tổng thu chi",
    );
  });
});
