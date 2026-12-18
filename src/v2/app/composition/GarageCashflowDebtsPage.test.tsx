import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { UseGarageCashflowExtension } from "@/v2/modules/cashflow-vouchers-garage";

const permission = vi.hoisted(() => ({ canRead: true }));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => permission.canRead,
}));
const refreshStats = vi.hoisted(() => vi.fn());
vi.mock("@/v2/shared/hooks/useV2InvalidateQueries", () => ({
  useV2InvalidateQueries: () => refreshStats,
}));
vi.mock("@/v2/modules/debts-garage", () => ({
  debtsStatsKey: ["debts", "stats"],
  debtsGarageKeys: { all: ["debts-garage"] },
  GARAGE_DEBTS_SHARED_PARAMS: ["groupBy"],
  useDebtsStatsQuery: () => ({ data: undefined }),
  useGarageDebtsTabs: ({ activeKey }: { activeKey: string }) => ({
    tabs: ["receivable", "payable"].map((key) => ({
      key,
      label: key,
      kind: "dashboard",
      content: null,
    })),
    actions:
      activeKey === "payable" ? <span data-testid="debt-actions" /> : null,
    overlays: <span data-testid="debt-overlays" />,
    overviewSection: <span data-testid="debt-overview-section" />,
  }),
}));
vi.mock("@/v2/modules/cases-garage", () => ({
  GarageCaseReconciliationDrawer: () => <span data-testid="recon-drawer" />,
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
        <button type="button" data-testid="refresh" onClick={ext.onRefresh} />
        <span data-testid="lookup">
          {(ext.lookupItems ?? []).map((i) => i.key).join(",")}
        </span>
        {ext.overview?.section}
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

  it("có quyền công nợ: hai tab công nợ có icon và chấm màu, kèm khối tổng quan, nút và overlay", () => {
    render(<GarageCashflowDebtsPage />);
    expect(screen.getByTestId("keys").textContent).toBe("receivable,payable");
    expect(screen.getByTestId("debt-overview-section")).toBeInTheDocument();
    expect(screen.getByTestId("styled").textContent).toBe("yes");
    expect(screen.getByTestId("debt-actions")).toBeInTheDocument();
    expect(screen.getByTestId("debt-overlays")).toBeInTheDocument();
    expect(screen.getByTestId("lookup").textContent).toBe("reconcile");
    expect(screen.getByTestId("recon-drawer")).toBeInTheDocument();
  });

  it("thiếu quyền đọc công nợ: không có tab, nút hay overlay công nợ", () => {
    permission.canRead = false;
    render(<GarageCashflowDebtsPage />);
    expect(screen.getByTestId("keys").textContent).toBe("");
    expect(screen.queryByTestId("debt-overview-section")).toBeNull();
    expect(screen.queryByTestId("debt-actions")).toBeNull();
    expect(screen.queryByTestId("debt-overlays")).toBeNull();
    expect(screen.getByTestId("lookup").textContent).toBe("");
  });

  it("trả hàm làm mới số liệu công nợ cho nút Làm mới", () => {
    permission.canRead = true;
    render(<GarageCashflowDebtsPage />);
    fireEvent.click(screen.getByTestId("refresh"));
    expect(refreshStats).toHaveBeenCalledTimes(1);
  });
});
