import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { reconciliationGarageApi } from "../../api/reconciliationGarageApi";
import { GarageReconHistoryDrawer } from "./GarageReconHistoryDrawer";

vi.mock("../../api/reconciliationGarageApi", () => ({
  reconciliationGarageApi: { history: vi.fn() },
}));
const history = vi.mocked(reconciliationGarageApi.history);

describe("GarageReconHistoryDrawer", () => {
  it("đối soát một phiếu: chỉ lấy lịch sử của phiếu đó, đóng thì không gọi", async () => {
    history.mockResolvedValue({
      items: [],
      pagination: { page: 1, totalPages: 0, total: 0 },
    });
    const drawer = (open: boolean) => (
      <QueryClientProvider client={client}>
        <GarageReconHistoryDrawer
          open={open}
          onClose={vi.fn()}
          caseId="c1"
          canRevert
          onReverted={vi.fn()}
        />
      </QueryClientProvider>
    );
    const client = new QueryClient();
    const { rerender } = render(drawer(false));
    expect(history).not.toHaveBeenCalled();
    rerender(drawer(true));
    await waitFor(() => expect(history).toHaveBeenCalledWith(1, "c1"));
  });
});
