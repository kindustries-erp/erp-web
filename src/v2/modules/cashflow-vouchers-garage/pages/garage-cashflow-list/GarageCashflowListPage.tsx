import * as React from "react";
import { useIsFetching } from "@tanstack/react-query";
import { Wallet } from "lucide-react";
import type { CashflowVoucherRecord } from "@/v2/core/cashflow-vouchers";
import {
  V2ConfirmModal,
  V2ModulePage,
  V2ModulePageTabVariant,
  V2PermissionGate,
} from "@/v2/shared/components";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useV2InvalidateQueries } from "@/v2/shared/hooks/useV2InvalidateQueries";
import { GarageVoucherBalancesModal } from "../../components/garage-voucher-balances";
import { GarageCashflowPrintFrame } from "../../components/garage-cashflow-print";
import { GarageCashflowDrawer } from "../../drawers/garage-cashflow-drawer";
import { GarageCashflowExportDrawer } from "../../drawers/garage-cashflow-export-drawer";
import "../../garageCashflow.locale";
import { garageCashflowKeys } from "../../api/queries/garageCashflowKeys";
import { useV2SearchParams } from "@/v2/shared/hooks/useV2SearchParams";
import {
  GARAGE_CASHFLOW_DEFAULT_TAB,
  GARAGE_CASHFLOW_TAB_FILTERS,
  GarageCashflowTab,
  isGarageCashflowTab,
} from "./garageCashflowList.config";
import {
  useNoGarageCashflowExtension,
  type UseGarageCashflowExtension,
} from "./GarageCashflowListPage.extension";
import { GarageCashflowHeaderActions } from "./GarageCashflowListPage.actions.header";
import { useGarageCashflowListPage } from "./GarageCashflowListPage.hook";
import { buildGarageCashflowTabs } from "./GarageCashflowListPage.tabs";
import { useGarageCashflowChipStats } from "./useGarageCashflowChipStats";

export interface GarageCashflowListPageProps {
  className?: string;
  /** Tab, nút và overlay của phần gắn thêm (công nợ), do tầng ghép truyền vào. */
  useExtension?: UseGarageCashflowExtension;
}

/**
 * Trang `/cashflow-garage` (Kế toán Garage): Tổng quan, Thu chi (gồm dự thu, dự chi) và các tab do tầng ghép
 * gắn thêm (công nợ phải thu, phải trả, chi phí vận hành). Tab đang mở nằm trên URL (`?tab=`) nên rời trang rồi quay lại vẫn giữ.
 */
const GarageCashflowListPageContent: React.FC<GarageCashflowListPageProps> = ({
  className,
  useExtension = useNoGarageCashflowExtension,
}) => {
  const state = useGarageCashflowListPage();
  const chipStats = useGarageCashflowChipStats(state.period);
  const { t } = state;
  const { cancelTarget } = state.commands;
  const urlTab = useV2SearchParams().get("tab") ?? GARAGE_CASHFLOW_DEFAULT_TAB;
  const extension = useExtension({
    activeKey: urlTab,
    openVoucher: state.setDrawer,
  });
  const refreshOwnStats = useV2InvalidateQueries([
    ...garageCashflowKeys.all,
    "stats",
  ]);
  const { onRefresh: refreshExtensionStats } = extension;
  const refreshOwnOverview = useV2InvalidateQueries(garageCashflowKeys.all);
  const isOwnOverviewFetching =
    useIsFetching({ queryKey: garageCashflowKeys.all }) > 0;
  const { onRefresh: refreshExtensionOverview } = extension.overview ?? {};
  const refreshOverview = React.useCallback(() => {
    refreshOwnOverview();
    refreshExtensionOverview?.();
  }, [refreshOwnOverview, refreshExtensionOverview]);
  const refreshStats = React.useCallback(() => {
    refreshOwnStats();
    refreshExtensionStats?.();
  }, [refreshOwnStats, refreshExtensionStats]);
  const tabs = React.useMemo(() => {
    // Thứ tự theo việc của kế toán: Tổng quan, Thu chi, rồi các tab ghép thêm (công nợ, chi phí vận hành).
    return [
      ...buildGarageCashflowTabs(state, chipStats, extension.overview),
      ...extension.tabs,
    ];
  }, [state, chipStats, extension.overview, extension.tabs]);
  // Tab không tồn tại (ví dụ thiếu quyền công nợ) thì khung mở tab mặc định.
  const activeKey = tabs.some((tab) => tab.key === urlTab)
    ? urlTab
    : GARAGE_CASHFLOW_DEFAULT_TAB;
  const cashflowTab = isGarageCashflowTab(activeKey) ? activeKey : null;

  return (
    <V2ModulePage<CashflowVoucherRecord>
      className={className}
      tabVariant={V2ModulePageTabVariant.HEADER}
      defaultTab={GARAGE_CASHFLOW_DEFAULT_TAB}
      title={t("v2.garageCashflow.page.title")}
      description={t("v2.garageCashflow.page.subtitle")}
      icon={<Wallet className="h-4 w-4" />}
      tabs={tabs}
      onRefresh={refreshStats}
      syncUrl
      actions={
        cashflowTab ? (
          <GarageCashflowHeaderActions
            t={t}
            activeTab={cashflowTab}
            canCreate={state.canCreate}
            openCreate={state.openCreate}
            openExport={() => state.setExportOpen(true)}
            lookupItems={extension.lookupItems}
            onReload={
              cashflowTab === GarageCashflowTab.OVERVIEW
                ? refreshOverview
                : undefined
            }
            isReloading={
              cashflowTab === GarageCashflowTab.OVERVIEW &&
              isOwnOverviewFetching
            }
          />
        ) : (
          extension.actions
        )
      }
      overlays={
        <>
          {state.renderDrawers((slotDrawer, slot) => (
            <GarageCashflowDrawer
              state={slotDrawer}
              onClose={() => {
                slot.close();
                if (state.drawer?.recordId === slotDrawer.recordId) {
                  state.closeDrawer();
                }
              }}
              onModeChange={(next) => {
                slot.update(next);
                if (state.drawer?.recordId === slotDrawer.recordId) {
                  state.setDrawer(next);
                }
              }}
              canUpdate={state.canUpdate}
            />
          ))}
          {state.exportOpen && cashflowTab && (
            <GarageCashflowExportDrawer
              onClose={() => state.setExportOpen(false)}
              filter={GARAGE_CASHFLOW_TAB_FILTERS[cashflowTab]}
              scopeLabel={t(`v2.garageCashflow.tabs.${cashflowTab}`)}
              tableQuery={state.tableQueries.current[cashflowTab] ?? null}
            />
          )}
          {extension.overlays}
          <GarageCashflowPrintFrame printer={state.printer} />
          <GarageVoucherBalancesModal
            result={state.commands.balances}
            onClose={state.commands.closeBalances}
          />
          <V2ConfirmModal
            open={!!cancelTarget}
            title={t("v2.garageCashflow.cancel.title")}
            message={t("v2.garageCashflow.cancel.message", {
              code: cancelTarget?.voucherCode ?? "",
            })}
            confirmLabel={t("v2.garageCashflow.cancel.confirm")}
            cancelLabel={t("v2.garageCashflow.cancel.back")}
            variant="danger"
            isLoading={state.commands.cancelling}
            onConfirm={() => void state.commands.confirmCancel()}
            onCancel={state.commands.closeCancel}
            onOpenChange={(open) => !open && state.commands.closeCancel()}
          />
        </>
      }
    />
  );
};

/** Thiếu quyền đọc thu chi garage thì hiện trang 403, không gọi API (tab công nợ có cổng quyền riêng ở tầng ghép). */
export const GarageCashflowListPage: React.FC<GarageCashflowListPageProps> = (
  props,
) => (
  <V2PermissionGate
    permission={{
      collection: V2ErpResource.GARAGE_CASHFLOW,
      action: V2ErpAction.READ,
    }}
  >
    <GarageCashflowListPageContent {...props} />
  </V2PermissionGate>
);
GarageCashflowListPage.displayName = "GarageCashflowListPage";
