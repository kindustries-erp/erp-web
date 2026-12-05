import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const api = vi.hoisted(() => ({
  startBackgroundExport: vi.fn(),
  listBackgroundHistory: vi.fn(),
  downloadBackgroundFile: vi.fn(),
}));
vi.mock("@/v2/shared/hooks/useViewport", () => ({
  useViewport: () => ({ isMobile: false }),
}));
vi.mock("../../api/garageCashflowExportApi", async (orig) => ({
  ...(await orig<object>()),
  garageCashflowExportApi: api,
}));

import "@/v2/core/cashflow-vouchers";
import { GarageCashflowExportDrawer } from "./GarageCashflowExportDrawer";

describe("GarageCashflowExportDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.listBackgroundHistory.mockResolvedValue({
      items: [],
      total: 0,
      page: 1,
      pageSize: 10,
      totalPages: 0,
    });
    api.startBackgroundExport.mockResolvedValue({ jobId: "j1", message: "OK" });
  });

  it("hiện cột cố định và bắt đầu xuất theo kỳ tháng hiện tại", async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <GarageCashflowExportDrawer
          onClose={vi.fn()}
          filter={{ status: "EXPECTED" }}
          scopeLabel="Phiếu thu chi"
          tableQuery={null}
        />
      </QueryClientProvider>,
    );
    expect(
      await screen.findByText("Cột trong file (cố định)"),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Mã phiếu").length).toBeGreaterThan(0);
    fireEvent.click(
      screen.getByRole("button", { name: /Xuất Excel|Bắt đầu/i }),
    );
    await waitFor(() => expect(api.startBackgroundExport).toHaveBeenCalled());
    const payload = api.startBackgroundExport.mock.calls[0][0];
    expect(payload.date_from).toMatch(/^\d{4}-\d{2}-01$/);
    expect(payload.status).toBe("EXPECTED");
  });
});
