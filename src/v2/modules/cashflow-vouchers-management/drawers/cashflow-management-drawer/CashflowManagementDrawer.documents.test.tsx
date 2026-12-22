import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({ traceabilityGraph: vi.fn() }));
vi.mock("../../api/cashflowManagementApi", () => ({
  cashflowManagementApi: api,
}));

import { CashflowDrawerDocumentsPanel } from "./CashflowManagementDrawer.documents";

const renderPanel = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <CashflowDrawerDocumentsPanel recordId="v1" />
    </QueryClientProvider>,
  );

describe("CashflowDrawerDocumentsPanel", () => {
  beforeEach(() => vi.resetAllMocks());

  it("tải sơ đồ của đúng dòng tiền đang mở", async () => {
    api.traceabilityGraph.mockReturnValue(new Promise(() => {}));
    renderPanel();
    expect(
      screen.getByText(/Sơ đồ chứng từ liên kết|Linked document graph/),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(api.traceabilityGraph).toHaveBeenCalledWith("v1"),
    );
  });
});
