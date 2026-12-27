import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { DebtExcessKind } from "@/v2/core/debts";
import { storyExcessResult } from "../../test/debtsGarage.story";

const api = vi.hoisted(() => ({ excessCases: vi.fn() }));
vi.mock("../../api/debtsGarageApi", async (orig) => {
  const actual = await orig<typeof import("../../api/debtsGarageApi")>();
  return { ...actual, debtsGarageApi: { ...actual.debtsGarageApi, ...api } };
});
vi.mock("@/v2/shared/hooks/useViewport", () => ({
  useViewport: () => ({ isMobile: false, isDesktop: true, isTablet: false }),
}));

import { DebtExcessDrawer } from "./DebtExcessDrawer";

const renderDrawer = (kind: DebtExcessKind) =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <DebtExcessDrawer kind={kind} onClose={vi.fn()} />
    </QueryClientProvider>,
  );

describe("DebtExcessDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.excessCases.mockResolvedValue(storyExcessResult);
  });

  it("chi vượt phần NCC: tổng, dòng phiếu, nhãn cột và ghi chú hoa hồng", async () => {
    renderDrawer("supplier-excess");
    await waitFor(() =>
      expect(api.excessCases).toHaveBeenCalledWith(
        "supplier-excess",
        expect.objectContaining({ page: 1, pageSize: 50 }),
      ),
    );
    expect(await screen.findByText("GR-PDV2611-0001")).toBeInTheDocument();
    const drawer = screen.getByTestId("debt-excess-drawer");
    expect(drawer).toHaveTextContent("Đã chi NCC");
    expect(drawer).toHaveTextContent("2.000.000 đ");
    expect(drawer).toHaveTextContent("dòng hoa hồng");
  });

  it("thu dư dùng nhãn phải thu, đã thu", async () => {
    renderDrawer("over-collected");
    await screen.findByText("GR-PDV2611-0001");
    const drawer = screen.getByTestId("debt-excess-drawer");
    expect(drawer).toHaveTextContent("Phải thu");
    expect(drawer).toHaveTextContent("Đã thu");
    expect(drawer).not.toHaveTextContent("dòng hoa hồng");
  });

  it("lỗi tải thì báo", async () => {
    api.excessCases.mockRejectedValue(new Error("x"));
    renderDrawer("over-paid");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Không tải được dữ liệu công nợ",
    );
  });
});
