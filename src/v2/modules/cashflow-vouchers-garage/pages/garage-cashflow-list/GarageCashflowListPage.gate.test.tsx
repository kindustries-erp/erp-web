import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const api = vi.hoisted(() => ({
  list: vi.fn(),
  options: vi.fn(),
  dashboard: vi.fn(),
  stats: vi.fn(),
}));

// Factory không import module khác (tránh vòng import với authStore làm treo vitest)
vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (selector?: (s: object) => unknown) => {
    const state = {
      effectivePermissions: [{ collection: "garage_debts", actions: ["read"] }],
      accessToken: "token",
    };
    return selector ? selector(state) : state;
  },
}));
vi.mock("../../api/garageCashflowApi", async (orig) => {
  const actual = await orig<typeof import("../../api/garageCashflowApi")>();
  return {
    ...actual,
    garageCashflowApi: { ...actual.garageCashflowApi, ...api },
  };
});

import { GarageCashflowListPage } from "./GarageCashflowListPage";

describe("GarageCashflowListPage – cổng quyền", () => {
  it("thiếu quyền đọc thu chi garage thì hiện 403 và không gọi API", () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <GarageCashflowListPage />
      </QueryClientProvider>,
    );
    expect(screen.getByTestId("v2-forbidden-state")).toBeInTheDocument();
    expect(api.list).not.toHaveBeenCalled();
    expect(api.dashboard).not.toHaveBeenCalled();
    expect(api.stats).not.toHaveBeenCalled();
  });
});
