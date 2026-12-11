import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GarageCustomersPage } from "../../pages/GarageCustomersPage";

const api = vi.hoisted(() => ({
  list: vi.fn(),
  options: vi.fn(),
  get: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
  suggest: vi.fn(),
  lookup: vi.fn(),
  vehicles: vi.fn(),
}));

vi.mock("@/v2/core/garage-customers/api/garageCustomersApi", async (orig) => ({
  ...(await orig<object>()),
  garageCustomersApi: api,
}));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => true,
}));

const record = {
  id: "g1",
  code: "KHG-0001",
  name: "Nguyễn Văn An",
  phone: "84912345678",
  email: null,
  address: "12 Lê Lợi",
  taxCode: null,
  notes: null,
  createdAt: "2026-12-01T00:00:00Z",
  updatedAt: null,
};

const renderPage = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({
          defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false },
          },
        })
      }
    >
      <div className="h-[800px]">
        <GarageCustomersPage />
      </div>
    </QueryClientProvider>,
  );

describe("GarageCustomersPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.list.mockResolvedValue({ items: [record], total: 1 });
    api.options.mockResolvedValue({ items: [], total: 0, next: null });
    api.get.mockResolvedValue(record);
  });

  it("loads the list and opens the customer drawer from the code cell", async () => {
    renderPage();
    await waitFor(() => expect(api.list).toHaveBeenCalled());

    fireEvent.click(await screen.findByText("KHG-0001"));

    await waitFor(() => expect(api.get).toHaveBeenCalledWith("g1"));
    expect(
      await screen.findByText("+84 912 345 678", { selector: "*" }),
    ).toBeInTheDocument();
  });

  it("opens an empty create drawer from the header button", async () => {
    renderPage();
    await waitFor(() => expect(api.list).toHaveBeenCalled());

    fireEvent.click(
      screen.getAllByRole("button", { name: "Thêm khách hàng" })[0]!,
    );

    expect(await screen.findByLabelText("Tên khách hàng")).toBeInTheDocument();
    expect(api.get).not.toHaveBeenCalled();
  });
});
