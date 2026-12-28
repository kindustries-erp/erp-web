import { FileSpreadsheet } from "lucide-react";
import { DebtDiagnosisChat } from "@/v2/core/debts";
import { V2Button } from "@/v2/shared/components";
import { debtDiagnosisApi } from "../../api";
import { DebtExportDrawer } from "../../drawers/debt-export-drawer";
import { DEBT_EXPORT_KIND_BY_TAB } from "../../drawers/debt-export-drawer/DebtExportDrawer.helper";
import { DebtExcessDrawer } from "../../drawers/debt-excess-drawer";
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

/** Drawer mốc tuổi nợ, thu/chi vượt, xuất Excel và chi tiết nhóm. Drawer phiếu thu chi do trang chủ quản giữ. */
export function GarageDebtsOverlays({
  state,
}: {
  state: GarageDebtsListState;
}) {
  return (
    <>
      {state.renderHorizonDrawers((slotHorizon, slot) => (
        <DebtHorizonDrawer
          horizon={slotHorizon}
          groupBy={state.sharedGroupBy}
          onClose={() => {
            slot.close();
            if (state.horizon === slotHorizon) state.setHorizon(null);
          }}
        />
      ))}
      {state.renderExcessDrawers((slotKind, slot) => (
        <DebtExcessDrawer
          kind={slotKind}
          onClose={() => {
            slot.close();
            if (state.excess === slotKind) state.setExcess(null);
          }}
        />
      ))}
      {state.exportOpen && (
        <DebtExportDrawer
          onClose={() => state.setExportOpen(false)}
          initialKind={DEBT_EXPORT_KIND_BY_TAB[state.activeTab]}
          filter={{ groupBy: state.groupBy, scope: state.scope }}
          queries={state.tableQueries.current}
        />
      )}
      {state.renderGroupDrawers((slotGroup, slot) => (
        <DebtGroupDrawer
          group={slotGroup}
          onClose={() => {
            slot.close();
            if (
              state.selectedGroup?.groupKey === slotGroup.groupKey &&
              state.selectedGroup?.direction === slotGroup.direction
            ) {
              state.setSelectedGroup(null);
            }
          }}
          onOpenVoucher={state.openVoucher}
          onAskWhyOwed={state.askWhyOwed}
        />
      ))}
      <DebtDiagnosisChat
        api={debtDiagnosisApi}
        onCreateReceipt={state.createDiagnosisReceipt}
        request={state.diagnosisRequest}
      />
    </>
  );
}
