import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { UseGarageCashflowExtension } from "@/v2/modules/cashflow-vouchers-garage";

const permission = vi.hoisted(() => ({ canRead: true }));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => permission.canRead,
}));
const refreshStats = vi.hoisted(() => vi.fn());
const active = vi.hoisted(() => ({ key: "payable" }));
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
vi.mock("@/v2/modules/operating-expenses-garage", () => ({
  OPEX_GARAGE_EMBEDDED_TAB: "opex",
  useOpexGarageEmbeddedTab: () => ({
    tab: { key: "opex", label: "opex", kind: "dashboard", content: null },
    actions: <span data-testid="opex-actions" />,
    overlays: <span data-testid="opex-overlays" />,
  }),
}));
vi.mock("./GarageLedgerDebtsTab", () => ({
  GARAGE_LEDGER_TAB: "ledger",
  GarageLedgerDebtsTab: () => null,
}));
vi.mock("@/v2/modules/cases-garage", () => ({
  ReconciliationGarageDrawer: () => <span data-testid="recon-drawer" />,
}));
vi.mock("@/v2/modules/cashflow-vouchers-garage", () => ({
  GarageCashflowListPage: ({
    useExtension,
  }: {
    useExtension: UseGarageCashflowExtension;
  }) => {
    const ext = useExtension({
      activeKey: active.key,
      openVoucher: vi.fn(),
    });
    return (
      <div>
        <span data-testid="keys">
          {ext.tabs.map((tab) => tab.key).join(",")}
        </span>
        <span data-testid="styled">
          {ext.tabs
            .filter((tab) => !["opex", "ledger"].includes(tab.key))
            .every((tab) => tab.tone && tab.icon)
            ? "yes"
            : "no"}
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
    active.key = "payable";
  });

  it("có quyền: hai tab công nợ (có icon, chấm màu) rồi chi phí vận hành và đối chiếu sổ cái, kèm khối tổng quan, nút và overlay", () => {
    render(<GarageCashflowDebtsPage />);
    expect(screen.getByTestId("keys").textContent).toBe(
      "receivable,payable,opex,ledger",
    );
    expect(screen.getByTestId("opex-overlays")).toBeInTheDocument();
    // Nút của chi phí vận hành chỉ hiện khi tab đó đang mở.
    expect(screen.queryByTestId("opex-actions")).toBeNull();
    expect(screen.getByTestId("debt-overview-section")).toBeInTheDocument();
    expect(screen.getByTestId("styled").textContent).toBe("yes");
    expect(screen.getByTestId("debt-actions")).toBeInTheDocument();
    expect(screen.getByTestId("debt-overlays")).toBeInTheDocument();
    expect(screen.getByTestId("lookup").textContent).toBe("reconcile");
    expect(screen.getByTestId("recon-drawer")).toBeInTheDocument();
  });

  it("thiếu quyền đọc: không có tab, nút hay overlay của công nợ lẫn chi phí vận hành", () => {
    permission.canRead = false;
    render(<GarageCashflowDebtsPage />);
    expect(screen.getByTestId("keys").textContent).toBe("");
    expect(screen.queryByTestId("debt-overview-section")).toBeNull();
    expect(screen.queryByTestId("debt-actions")).toBeNull();
    expect(screen.queryByTestId("debt-overlays")).toBeNull();
    expect(screen.queryByTestId("opex-overlays")).toBeNull();
    expect(screen.getByTestId("lookup").textContent).toBe("");
  });

  it("trả hàm làm mới số liệu công nợ cho nút Làm mới", () => {
    permission.canRead = true;
    render(<GarageCashflowDebtsPage />);
    fireEvent.click(screen.getByTestId("refresh"));
    expect(refreshStats).toHaveBeenCalledTimes(1);
  });

  it("mở tab Chi phí vận hành: nút header là nút của chi phí, không phải của công nợ", () => {
    active.key = "opex";
    render(<GarageCashflowDebtsPage />);
    expect(screen.getByTestId("opex-actions")).toBeInTheDocument();
    expect(screen.queryByTestId("debt-actions")).toBeNull();
  });
});
