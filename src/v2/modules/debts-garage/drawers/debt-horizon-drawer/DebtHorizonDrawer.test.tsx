import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const api = vi.hoisted(() => ({ horizonCases: vi.fn() }));
vi.mock("../../api/debtsGarageApi", async (orig) => {
  const actual = await orig<typeof import("../../api/debtsGarageApi")>();
  return { ...actual, debtsGarageApi: { ...actual.debtsGarageApi, ...api } };
});
vi.mock("@/v2/shared/hooks/useViewport", () => ({
  useViewport: () => ({ isMobile: false, isDesktop: true, isTablet: false }),
}));

import { DebtHorizonDrawer } from "./DebtHorizonDrawer";

const row = {
  id: "d1",
  caseId: "c1",
  soChungTu: "PSC-0009",
  bienSoXe: "51K99999",
  accountKey: "MAIN",
  customerCode: "KH9",
  customerName: "Khách mẫu",
  totalAmount: 5_000_000,
  paidAmount: 1_000_000,
  balanceAmount: 4_000_000,
  completionDate: "2026-09-01",
  agingDays: 45,
  branchExternalId: null,
  status: "OPEN",
  description: "",
};

const renderDrawer = (horizon: "overdue31To60" | null) =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <DebtHorizonDrawer
        horizon={horizon}
        groupBy="vehicle"
        onClose={vi.fn()}
      />
    </QueryClientProvider>,
  );

describe("DebtHorizonDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.horizonCases.mockResolvedValue({
      items: [row],
      total: 1,
      summary: {
        horizon: "overdue31To60",
        horizonLabel: "",
        receivableAmount: 4_000_000,
        receivableTotalAmount: 5_000_000,
        receivedAmount: 1_000_000,
        receivableCount: 1,
        topPartners: [],
      },
    });
  });

  it("đóng thì không gọi API", () => {
    renderDrawer(null);
    expect(api.horizonCases).not.toHaveBeenCalled();
  });

  it("mở theo mốc: tiêu đề, số tổng và dòng phiếu", async () => {
    renderDrawer("overdue31To60");
    await waitFor(() =>
      expect(api.horizonCases).toHaveBeenCalledWith(
        "overdue31To60",
        expect.objectContaining({ page: 1 }),
        "vehicle",
      ),
    );
    expect(await screen.findByText("PSC-0009")).toBeInTheDocument();
    const drawer = screen.getByTestId("debt-horizon-drawer");
    expect(drawer).toHaveTextContent("4.000.000 đ");
    expect(screen.getAllByText(/Quá hạn 31–60 ngày/).length).toBeGreaterThan(0);
  });
});
