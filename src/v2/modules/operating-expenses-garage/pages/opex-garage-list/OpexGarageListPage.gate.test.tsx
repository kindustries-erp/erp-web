import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const api = vi.hoisted(() => ({ list: vi.fn(), options: vi.fn() }));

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

describe("OpexGarageListPage – cổng quyền", () => {
  it("thiếu quyền đọc garage thì hiện 403 và không gọi API", () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <OpexGarageListPage />
      </QueryClientProvider>,
    );
    expect(screen.getByTestId("v2-forbidden-state")).toBeInTheDocument();
    expect(api.list).not.toHaveBeenCalled();
  });
});
