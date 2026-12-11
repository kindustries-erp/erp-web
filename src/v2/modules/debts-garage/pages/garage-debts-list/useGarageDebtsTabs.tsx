import * as React from "react";
import type { DebtGroupRow } from "@/v2/core/debts";
import type { V2ModuleTab } from "@/v2/shared/components";
import type { GarageCashflowDrawerState } from "@/v2/modules/cashflow-vouchers-garage";
import { GARAGE_DEBTS_TABS, isGarageDebtsTab } from "./garageDebtsList.config";
import { useGarageDebtsListPage } from "./GarageDebtsListPage.hook";
import {
  GarageDebtsHeaderActions,
  GarageDebtsOverlays,
} from "./GarageDebtsListPage.parts";
import { buildGarageDebtsTabs } from "./GarageDebtsListPage.tabs";
import { DebtsOverviewSection } from "./overview/DebtsOverviewSection";

export interface UseGarageDebtsTabsInput {
  /** Tab đang mở của trang chủ quản (key bất kỳ; chỉ các key công nợ mới kích hoạt nút công nợ). */
  activeKey: string;
  /** Mở phiếu thu chi bằng drawer của trang chủ quản. */
  onOpenVoucher: (state: GarageCashflowDrawerState) => void;
}

/**
 * Tab công nợ để nhúng vào trang khác (Tài chính Garage): danh sách tab, nút header,
 * và overlay. "Xem theo", phạm vi, bộ lọc bảng nằm trên URL; lựa chọn dòng nằm ở sessionStorage.
 */
export function useGarageDebtsTabs({
  activeKey,
  onOpenVoucher,
}: UseGarageDebtsTabsInput) {
  const state = useGarageDebtsListPage({
    activeTab: isGarageDebtsTab(activeKey) ? activeKey : undefined,
    onOpenVoucher,
  });
  const tabs = React.useMemo<V2ModuleTab<DebtGroupRow>[]>(
    () => buildGarageDebtsTabs(state),
    [state],
  );
  return {
    tabs,
    tabKeys: GARAGE_DEBTS_TABS,
    /** Khối Công nợ để trang chủ quản đặt trong tab Tổng quan của nó. */
    overviewSection: <DebtsOverviewSection state={state} />,
    /** Nút "Xuất Excel"; `null` khi tab đang mở không phải tab công nợ. */
    actions: isGarageDebtsTab(activeKey) ? (
      <GarageDebtsHeaderActions state={state} />
    ) : null,
    overlays: <GarageDebtsOverlays state={state} />,
  };
}
