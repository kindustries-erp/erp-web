import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const api = vi.hoisted(() => ({ analytics: vi.fn(), list: vi.fn() }));

// Factory không import module khác (tránh vòng import với authStore làm treo vitest)
vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (selector?: (s: object) => unknown) => {
    const state = {
      effectivePermissions: [{ collection: "garage", actions: ["read"] }],
      accessToken: "token",
    };
    return selector ? selector(state) : state;
  },
}));
vi.mock("../../api/debtsGarageApi", async (orig) => {
  const actual = await orig<typeof import("../../api/debtsGarageApi")>();
  return { ...actual, debtsGarageApi: { ...actual.debtsGarageApi, ...api } };
});

import { GarageDebtsListPage } from "./GarageDebtsListPage";

describe("GarageDebtsListPage – cổng quyền", () => {
  it("thiếu quyền đọc công nợ garage thì hiện 403 và không gọi API", () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <GarageDebtsListPage />
      </QueryClientProvider>,
    );
    expect(screen.getByTestId("v2-forbidden-state")).toBeInTheDocument();
    expect(screen.queryByTestId("debts-overview-tab")).not.toBeInTheDocument();
    expect(api.analytics).not.toHaveBeenCalled();
    expect(api.list).not.toHaveBeenCalled();
  });
});
