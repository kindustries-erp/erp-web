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
vi.mock("../../api/opexGarageExportApi", async (orig) => ({
  ...(await orig<object>()),
  opexGarageExportApi: api,
}));

import { OpexGarageExportDrawer } from "./OpexGarageExportDrawer";

describe("OpexGarageExportDrawer", () => {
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
        <OpexGarageExportDrawer
          onClose={vi.fn()}
          filter={{}}
          tableQuery={null}
        />
      </QueryClientProvider>,
    );
    expect(
      await screen.findByText("Cột trong file (cố định)"),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Mã loại").length).toBeGreaterThan(0);
    fireEvent.click(
      screen.getByRole("button", { name: /Xuất Excel|Bắt đầu/i }),
    );
    await waitFor(() => expect(api.startBackgroundExport).toHaveBeenCalled());
    const payload = api.startBackgroundExport.mock.calls[0][0];
    expect(payload.periodFrom).toMatch(/^\d{4}-\d{2}$/);
    expect(payload.periodFrom).toBe(payload.periodTo);
  });
});
