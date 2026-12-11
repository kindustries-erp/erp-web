import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GarageItemsPage } from "../../pages/GarageItemsPage";

const api = vi.hoisted(() => ({
  list: vi.fn(),
  options: vi.fn(),
  get: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
}));

vi.mock("@/v2/core/items-garage/api/garageItemsApi", () => ({
  garageItemsV2Api: api,
}));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => true,
}));

const renderPage = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <div className="h-[800px]">
        <GarageItemsPage />
      </div>
    </QueryClientProvider>,
  );
};

describe("GarageItemsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.list.mockResolvedValue({
      items: [
        {
          id: "r1",
          itemCode: "DV-THAY-NHOT",
          itemName: "Thay nhớt",
          unit: "Lần",
          itemType: "DV",
          itemGroup: "DV-S",
          unitPrice: 150000,
          createdAt: "2026-01-01",
        },
      ],
      total: 1,
    });
    api.options.mockResolvedValue({ items: [], total: 0, next: null });
  });

  it("tải danh sách qua API module và hiện đơn giá có phân cách nghìn", async () => {
    renderPage();
    expect(await screen.findAllByText("Thay nhớt")).not.toHaveLength(0);
    expect(screen.getAllByText("150.000")).not.toHaveLength(0);
    await waitFor(() => expect(api.list).toHaveBeenCalled());
  });
});
