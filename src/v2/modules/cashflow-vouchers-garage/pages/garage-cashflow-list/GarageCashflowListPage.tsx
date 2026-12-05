import * as React from "react";
import { Wallet } from "lucide-react";
import type { CashflowVoucherRecord } from "@/v2/core/cashflow-vouchers";
import {
  V2ConfirmModal,
  V2ModulePage,
  V2ModulePageTabVariant,
  V2PermissionGate,
} from "@/v2/shared/components";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { GarageCashflowPrintFrame } from "../../components/garage-cashflow-print";
import { GarageCashflowDrawer } from "../../drawers/garage-cashflow-drawer";
import { GarageCashflowExportDrawer } from "../../drawers/garage-cashflow-export-drawer";
import "../../garageCashflow.locale";
import {
  GARAGE_CASHFLOW_TAB_FILTERS,
  GarageCashflowTab,
} from "./garageCashflowList.config";
import { GarageCashflowHeaderActions } from "./GarageCashflowListPage.actions.header";
import { useGarageCashflowListPage } from "./GarageCashflowListPage.hook";
import { buildGarageCashflowTabs } from "./GarageCashflowListPage.tabs";

export interface GarageCashflowListPageProps {
  className?: string;
}

/** Trang `/garage-cashflow-v2`: tổng quan và một bảng phiếu thu chi (gồm dự thu, dự chi). */
const GarageCashflowListPageContent: React.FC<GarageCashflowListPageProps> = ({
  className,
}) => {
  const state = useGarageCashflowListPage();
  const { t } = state;
  const { cancelTarget } = state.commands;
  const tabs = React.useMemo(() => buildGarageCashflowTabs(state), [state]);

  return (
    <V2ModulePage<CashflowVoucherRecord>
      className={className}
      tabVariant={V2ModulePageTabVariant.PILL}
      title={t("v2.garageCashflow.page.title")}
      description={t("v2.garageCashflow.page.subtitle")}
      icon={<Wallet className="h-4 w-4" />}
      tabs={tabs}
      activeTab={state.activeTab}
      onTabChange={(key) => state.setActiveTab(key as GarageCashflowTab)}
      syncUrl
      actions={
        <GarageCashflowHeaderActions
          t={t}
          activeTab={state.activeTab}
          canCreate={state.canCreate}
          openCreate={state.openCreate}
          openExport={() => state.setExportOpen(true)}
        />
      }
      overlays={
        <>
          <GarageCashflowDrawer
            state={state.drawer}
            onClose={state.closeDrawer}
            onModeChange={state.setDrawer}
            canUpdate={state.canUpdate}
          />
          {state.exportOpen && (
            <GarageCashflowExportDrawer
              onClose={() => state.setExportOpen(false)}
              filter={GARAGE_CASHFLOW_TAB_FILTERS[state.activeTab]}
              scopeLabel={t(`v2.garageCashflow.tabs.${state.activeTab}`)}
              tableQuery={state.tableQueries.current[state.activeTab] ?? null}
            />
          )}
          <GarageCashflowPrintFrame printer={state.printer} />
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

/** Thiếu quyền đọc thu chi garage thì hiện trang 403, không gọi API. */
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
