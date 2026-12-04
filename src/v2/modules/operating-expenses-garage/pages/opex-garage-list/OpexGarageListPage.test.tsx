import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { opexRow } from "../../test/opexGarage.fixtures";

const api = vi.hoisted(() => ({
  list: vi.fn(),
  remove: vi.fn(),
  get: vi.fn(),
  options: vi.fn(),
  listBranches: vi.fn(),
}));

// Factory không import module khác (tránh vòng import với authStore làm treo vitest)
vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (selector?: (s: object) => unknown) => {
    const state = {
      effectivePermissions: [
        {
          collection: "garage",
          actions: ["read", "create", "update", "delete"],
        },
      ],
      accessToken: "token",
    };
    return selector ? selector(state) : state;
  },
}));
vi.mock("@/v2/shared/hooks/useViewport", () => ({
  useViewport: () => ({ isMobile: false }),
}));
vi.mock("../../api/operatingExpensesGarageApi", async (orig) => {
  const actual =
    await orig<typeof import("../../api/operatingExpensesGarageApi")>();
  return {
    ...actual,
    operatingExpensesGarageApi: {
      ...actual.operatingExpensesGarageApi,
      ...api,
    },
  };
});

import { OpexGarageListPage } from "./OpexGarageListPage";

const renderPage = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <OpexGarageListPage />
    </QueryClientProvider>,
  );

describe("OpexGarageListPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState(null, "", "/garage-opex-v2");
    api.options.mockResolvedValue({ items: [], total: 0, next: null });
    api.listBranches.mockResolvedValue([
      { id: "b-pq", code: "PQ", name: "Phú Quốc" },
    ]);
    api.list.mockResolvedValue({
      items: [
        opexRow(),
        opexRow({
          id: "opex-2",
          categoryName: "HHBH phiếu chi",
          isReadOnly: true,
          sourceCashflowVoucherId: "v-1",
        }),
      ],
      total: 2,
      summaries: {
        amount: {
          total: 30_000_000,
          pageSubtotal: 30_000_000,
          cumulative: 30_000_000,
        },
      },
    });
  });

  it("tab Tất cả gửi summaryKeys tiền, không gửi costGroup; hiện dòng và tổng", async () => {
    renderPage();
    await screen.findByText("Lương tháng 11");
    expect(api.list).toHaveBeenCalledWith(
      expect.objectContaining({
        summaryKeys: expect.arrayContaining(["amount", "ojAmount"]),
      }),
      { costGroup: undefined },
    );
    expect((await screen.findAllByText(/30\.000\.000/)).length).toBeGreaterThan(
      0,
    );
  });

  it("chuyển tab Giá vốn gửi costGroup=COGS", async () => {
    renderPage();
    await screen.findByText("Lương tháng 11");
    fireEvent.click(screen.getByRole("tab", { name: "Giá vốn" }));
    await waitFor(() =>
      expect(api.list).toHaveBeenCalledWith(expect.anything(), {
        costGroup: "COGS",
      }),
    );
  });

  it("xóa mềm qua hộp xác nhận", async () => {
    api.remove.mockResolvedValue(undefined);
    renderPage();
    await screen.findByText("Lương tháng 11");
    fireEvent.click(
      screen.getAllByRole("button", { name: "Thao tác khác" })[0],
    );
    fireEvent.click(await screen.findByText("Xóa"));
    expect(
      await screen.findByText(/sẽ bị xóa mềm khỏi danh sách/),
    ).toBeInTheDocument();
    const btns = screen.getAllByRole("button", { name: "Xóa" });
    fireEvent.click(btns[btns.length - 1]);
    await waitFor(() => expect(api.remove).toHaveBeenCalledWith("opex-1"));
  });

  it("dòng từ phiếu chi khóa Sửa và Xóa", async () => {
    renderPage();
    await screen.findByText("HHBH phiếu chi");
    fireEvent.click(
      screen.getAllByRole("button", { name: "Thao tác khác" })[1],
    );
    const edit = await screen.findByRole("menuitem", { name: /Chỉnh sửa/ });
    expect(edit).toBeDisabled();
    expect(screen.getByRole("menuitem", { name: /Xóa/ })).toBeDisabled();
  });
});
