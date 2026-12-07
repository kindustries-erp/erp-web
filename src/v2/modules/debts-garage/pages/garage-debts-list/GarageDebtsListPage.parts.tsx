import { FileSpreadsheet } from "lucide-react";
import { V2Button } from "@/v2/shared/components";
import { DebtExportDrawer } from "../../drawers/debt-export-drawer";
import { DEBT_EXPORT_KIND_BY_TAB } from "../../drawers/debt-export-drawer/DebtExportDrawer.helper";
import { DebtGroupDrawer } from "../../drawers/debt-group-drawer";
import { DebtHorizonDrawer } from "../../drawers/debt-horizon-drawer";
import type { GarageDebtsListState } from "./GarageDebtsListPage.hook";

/** Nút "Xuất Excel" công nợ: header của tab Phải thu, Phải trả và khối Công nợ ở Tổng quan. */
export function GarageDebtsHeaderActions({
  state,
  testId = "debts-garage-export",
}: {
  state: GarageDebtsListState;
  /** Khối Công nợ ở Tổng quan còn mount khi sang tab bảng nên cần id riêng. */
  testId?: string;
}) {
  const { t } = state;
  return (
    <V2Button
      variant="outline"
      data-testid={testId}
      onClick={() => state.setExportOpen(true)}
      className="min-h-[44px] gap-1.5 sm:min-h-0"
    >
      <FileSpreadsheet className="h-4 w-4" />
      {t("v2.debtsGarage.export.open")}
    </V2Button>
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
