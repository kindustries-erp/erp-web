import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ChartOfAccountsPage } from "../../pages/ChartOfAccountsPage";

const api = vi.hoisted(() => ({
  list: vi.fn(),
  columnOptions: vi.fn(),
  accountOptions: vi.fn(),
  get: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
}));
const auth = vi.hoisted(() => ({ allowed: true }));

vi.mock("@/v2/core/chart-of-accounts/api/chartAccountsApi", () => ({
  chartAccountsV2Api: api,
}));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => auth.allowed,
}));
vi.mock("@/v2/shared/components", () => ({
  V2PermissionGate: ({ children }: { children: React.ReactNode }) =>
    auth.allowed ? children : <div>Không có quyền</div>,
  useDrawerCancelEdit: () => ({}),
}));

const renderPage = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <div className="h-[800px]">
        <ChartOfAccountsPage />
      </div>
    </QueryClientProvider>,
  );
};

describe("ChartOfAccountsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth.allowed = true;
    api.list.mockResolvedValue({
      items: [
        {
          id: "a1",
          accountCode: "6421",
          accountName: "Chi phí nhân viên quản lý",
          accountType: "EXPENSE",
          parent: { id: "p", code: "642", name: "Chi phí quản lý" },
          isActive: true,
        },
      ],
      total: 1,
    });
  });

  it("tải danh sách qua API V2 và hiện tài khoản mẹ", async () => {
    renderPage();
    expect(
      await screen.findAllByText("Chi phí nhân viên quản lý"),
    ).not.toHaveLength(0);
    expect(screen.getAllByText("642 — Chi phí quản lý")).not.toHaveLength(0);
    await waitFor(() => expect(api.list).toHaveBeenCalled());
  });

  it("không có quyền đọc thì không gọi API", () => {
    auth.allowed = false;
    renderPage();
    expect(screen.getByText("Không có quyền")).toBeInTheDocument();
    expect(api.list).not.toHaveBeenCalled();
  });
});
