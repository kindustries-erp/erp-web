import { FileSpreadsheet } from "lucide-react";
import { DebtGroupBySelect } from "@/v2/core/debts";
import { V2Button } from "@/v2/shared/components";
import { DebtExportDrawer } from "../../drawers/debt-export-drawer";
import { DEBT_EXPORT_KIND_BY_TAB } from "../../drawers/debt-export-drawer/DebtExportDrawer.helper";
import { DebtGroupDrawer } from "../../drawers/debt-group-drawer";
import { DebtHorizonDrawer } from "../../drawers/debt-horizon-drawer";
import { GarageDebtsTab } from "./garageDebtsList.config";
import type { GarageDebtsListState } from "./GarageDebtsListPage.hook";

/** Nút "Xem theo" (chỉ ở tab Tổng quan công nợ) và "Xuất Excel" của các tab công nợ. */
export function GarageDebtsHeaderActions({
  state,
}: {
  state: GarageDebtsListState;
}) {
  const { t } = state;
  return (
    <>
      {state.activeTab === GarageDebtsTab.OVERVIEW && (
        <DebtGroupBySelect value={state.groupBy} onChange={state.setGroupBy} />
      )}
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
  );
}

/** Drawer mốc tuổi nợ, xuất Excel và chi tiết nhóm. Drawer phiếu thu chi do trang chủ quản giữ. */
export function GarageDebtsOverlays({
  state,
}: {
  state: GarageDebtsListState;
}) {
  return (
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
    </>
  );
}
