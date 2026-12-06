import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { UseGarageCashflowExtension } from "@/v2/modules/cashflow-vouchers-garage";

const permission = vi.hoisted(() => ({ canRead: true }));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => permission.canRead,
}));
vi.mock("@/v2/modules/debts-garage", () => ({
  useDebtsAnalyticsQuery: () => ({ data: undefined }),
  useGarageDebtsTabs: ({ activeKey }: { activeKey: string }) => ({
    tabs: ["debts-overview", "receivable", "payable"].map((key) => ({
      key,
      label: key,
      kind: "dashboard",
      content: null,
    })),
    actions:
      activeKey === "payable" ? <span data-testid="debt-actions" /> : null,
    overlays: <span data-testid="debt-overlays" />,
  }),
}));
vi.mock("@/v2/modules/cashflow-vouchers-garage", () => ({
  GarageCashflowListPage: ({
    useExtension,
  }: {
    useExtension: UseGarageCashflowExtension;
  }) => {
    const ext = useExtension({ activeKey: "payable", openVoucher: vi.fn() });
    return (
      <div>
        <span data-testid="keys">
          {ext.tabs.map((tab) => tab.key).join(",")}
        </span>
        <span data-testid="styled">
          {ext.tabs.every((tab) => tab.tone && tab.icon) ? "yes" : "no"}
        </span>
        {ext.actions}
        {ext.overlays}
      </div>
    );
  },
}));

import { GarageCashflowDebtsPage } from "./GarageCashflowDebtsPage";

describe("GarageCashflowDebtsPage", () => {
  beforeEach(() => {
    permission.canRead = true;
  });

  it("có quyền công nợ: ba tab công nợ có icon và chấm màu, kèm nút và overlay", () => {
    render(<GarageCashflowDebtsPage />);
    expect(screen.getByTestId("keys").textContent).toBe(
      "debts-overview,receivable,payable",
    );
    expect(screen.getByTestId("styled").textContent).toBe("yes");
    expect(screen.getByTestId("debt-actions")).toBeInTheDocument();
    expect(screen.getByTestId("debt-overlays")).toBeInTheDocument();
  });

  it("thiếu quyền đọc công nợ: không có tab, nút hay overlay công nợ", () => {
    permission.canRead = false;
    render(<GarageCashflowDebtsPage />);
    expect(screen.getByTestId("keys").textContent).toBe("");
    expect(screen.queryByTestId("debt-actions")).toBeNull();
    expect(screen.queryByTestId("debt-overlays")).toBeNull();
  });
});
