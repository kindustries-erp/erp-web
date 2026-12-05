import * as React from "react";
import { FileSpreadsheet, Wallet } from "lucide-react";
import { DebtGroupBySelect, type DebtGroupRow } from "@/v2/core/debts";
import {
  V2Button,
  V2ModulePage,
  V2ModulePageTabVariant,
  V2PermissionGate,
} from "@/v2/shared/components";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { DebtExportDrawer } from "../../drawers/debt-export-drawer";
import { DebtGroupDrawer } from "../../drawers/debt-group-drawer";
import { DebtHorizonDrawer } from "../../drawers/debt-horizon-drawer";
import { GarageCashflowDrawer } from "@/v2/modules/cashflow-vouchers-garage";
import "../../debtsGarage.locale";
import { useGarageDebtsListPage } from "./GarageDebtsListPage.hook";
import { DEBT_EXPORT_KIND_BY_TAB } from "../../drawers/debt-export-drawer/DebtExportDrawer.helper";
import { buildGarageDebtsTabs } from "./GarageDebtsListPage.tabs";

export interface GarageDebtsListPageProps {
  className?: string;
}

/** Trang `/garage-debts-v2`: Tổng quan, Phải thu, Phải trả (nút "Xem theo": xe, khách hàng, đối tượng; mặc định theo xe). */
const GarageDebtsListPageContent: React.FC<GarageDebtsListPageProps> = ({
  className,
}) => {
  const state = useGarageDebtsListPage();
  const { t } = state;
  const tabs = React.useMemo(() => buildGarageDebtsTabs(state), [state]);

  return (
    <V2ModulePage<DebtGroupRow>
      className={className}
      tabVariant={V2ModulePageTabVariant.PILL}
      title={t("v2.debtsGarage.page.title")}
      description={t("v2.debtsGarage.page.subtitle")}
      icon={<Wallet className="h-4 w-4" />}
      actions={
        <>
          <DebtGroupBySelect
            value={state.groupBy}
            onChange={state.setGroupBy}
          />
          <V2Button
            variant="outline"
            data-testid="debts-garage-export"
            onClick={() => state.setExportOpen(true)}
            className="min-h-[44px] gap-1.5 sm:min-h-0"
          >
            <FileSpreadsheet className="h-4 w-4" />
            {t("v2.debtsGarage.export.open")}
          </V2Button>
        </>
      }
      tabs={tabs}
      activeTab={state.activeTab}
      onTabChange={(key) => state.setActiveTab(key as typeof state.activeTab)}
      syncUrl
      overlays={
        <>
          <DebtHorizonDrawer
            horizon={state.horizon}
            groupBy={state.groupBy}
            onClose={() => state.setHorizon(null)}
          />
          {state.exportOpen && (
            <DebtExportDrawer
              onClose={() => state.setExportOpen(false)}
              initialKind={DEBT_EXPORT_KIND_BY_TAB[state.activeTab]}
              filter={{ groupBy: state.groupBy, scope: state.scope }}
              queries={state.tableQueries.current}
            />
          )}
          <DebtGroupDrawer
            group={state.selectedGroup}
            onClose={() => state.setSelectedGroup(null)}
            onOpenVoucher={state.openVoucher}
          />
          <GarageCashflowDrawer
            state={state.voucherDrawer}
            onClose={() => state.setVoucherDrawer(null)}
            onModeChange={state.setVoucherDrawer}
            canUpdate={false}
          />
        </>
      }
    />
  );
};
/** Thiếu quyền đọc công nợ garage thì hiện trang 403, không gọi API. */
export const GarageDebtsListPage: React.FC<GarageDebtsListPageProps> = (
  props,
) => (
  <V2PermissionGate
    permission={{
      collection: V2ErpResource.GARAGE_DEBTS,
      action: V2ErpAction.READ,
    }}
  >
    <GarageDebtsListPageContent {...props} />
  </V2PermissionGate>
);
GarageDebtsListPage.displayName = "GarageDebtsListPage";
