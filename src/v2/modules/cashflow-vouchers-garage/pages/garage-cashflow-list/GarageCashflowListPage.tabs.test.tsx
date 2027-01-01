import { describe, expect, it, vi } from "vitest";
import {
  buildCashflowColumns,
  type CashflowVoucherRecord,
} from "@/v2/core/cashflow-vouchers";
import type { GarageCashflowListState } from "./GarageCashflowListPage.hook";
import { buildGarageCashflowTabs } from "./GarageCashflowListPage.tabs";
import { GarageCashflowTab } from "./garageCashflowList.config";

const t = (key: string, fallback?: string) => fallback ?? key;

const vouchersTable = () => {
  const state = {
    t,
    resetKeyOf: () => undefined,
    columns: buildCashflowColumns(t, { openDetail: vi.fn() }),
    view: "overview",
    selectView: vi.fn(),
    openDetail: vi.fn(),
    tableQueries: { current: {} },
  } as unknown as GarageCashflowListState;
  const tab = buildGarageCashflowTabs(state).find(
    (item) => item.key === GarageCashflowTab.VOUCHERS,
  );
  if (tab?.kind !== "list") throw new Error("Thiếu tab danh sách phiếu");
  return tab.table;
};

describe("tab Thu chi", () => {
  it("làm mờ dòng phiếu đã hủy, phiếu khác giữ nguyên", () => {
    const { getRowClassName } = vouchersTable();
    const row = (status: string) => ({ status }) as CashflowVoucherRecord;
    expect(getRowClassName?.(row("CANCELLED"), 1)).toBe("opacity-50");
    expect(getRowClassName?.(row("PAID"), 1)).toBeUndefined();
  });

  it("cả hai chế độ xem mở đầu bằng Trạng thái, Loại, Mã phiếu", () => {
    const items = vouchersTable().toolbar?.viewModes?.items ?? [];
    expect(items.map((v) => v.columns?.order?.slice(0, 3))).toEqual([
      ["status", "cashflowKind", "voucherCode"],
      ["status", "cashflowKind", "voucherCode"],
    ]);
  });
});
