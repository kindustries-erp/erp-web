import * as React from "react";
import { Wallet } from "lucide-react";
import type { DebtGroupRow } from "@/v2/core/debts";
import {
  V2ModulePage,
  V2ModulePageTabVariant,
  V2PermissionGate,
} from "@/v2/shared/components";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { GarageCashflowDrawer } from "@/v2/modules/cashflow-vouchers-garage";
import "../../debtsGarage.locale";
import { useGarageDebtsListPage } from "./GarageDebtsListPage.hook";
import {
  GarageDebtsHeaderActions,
  GarageDebtsOverlays,
} from "./GarageDebtsListPage.parts";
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
      actions={<GarageDebtsHeaderActions state={state} />}
      tabs={tabs}
      activeTab={state.activeTab}
      onTabChange={(key) => state.setActiveTab(key as typeof state.activeTab)}
      syncUrl
      overlays={
        <>
          <GarageDebtsOverlays state={state} />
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
