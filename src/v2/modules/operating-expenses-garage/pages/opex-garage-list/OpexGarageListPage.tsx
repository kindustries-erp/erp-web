import * as React from "react";
import { FileSpreadsheet, Plus, Receipt } from "lucide-react";
import { OpexCostGroup } from "@/v2/core/operating-expenses";
import type { OperatingExpenseRecord } from "@/v2/core/operating-expenses";
import {
  V2Button,
  V2ConfirmModal,
  V2ModulePage,
  V2ModulePageTabVariant,
  V2PermissionGate,
} from "@/v2/shared/components";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { OpexGarageDrawer } from "../../drawers/opex-garage-drawer";
import { OpexGarageExportDrawer } from "../../drawers/opex-garage-export-drawer";
import "../../opexGarage.locale";
import { useOpexGarageListPage } from "./OpexGarageListPage.hook";
import { buildOpexGarageTabs } from "./OpexGarageListPage.tabs";

const costGroupOfTab = (tab: string) =>
  Object.values(OpexCostGroup).find((g) => g === tab);

export interface OpexGarageListPageProps {
  className?: string;
}

/** Trang `/garage-opex-v2`: bảng chi phí theo nhóm, drawer và hộp xóa. */
const OpexGarageListPageContent: React.FC<OpexGarageListPageProps> = ({
  className,
}) => {
  const state = useOpexGarageListPage();
  const { t } = state;
  const tabs = React.useMemo(() => buildOpexGarageTabs(state), [state]);

  return (
    <V2ModulePage<OperatingExpenseRecord>
      className={className}
      tabVariant={V2ModulePageTabVariant.HEADER}
      title={t("v2.opexGarage.page.title")}
      description={t("v2.opexGarage.page.subtitle")}
      icon={<Receipt className="h-4 w-4" />}
      tabs={tabs}
      activeTab={state.activeTab}
      onTabChange={(key) => state.setActiveTab(key as typeof state.activeTab)}
      syncUrl
      actions={
        <>
          <V2Button
            variant="outline"
            data-testid="opex-garage-export"
            onClick={() => state.setExportOpen(true)}
            className="min-h-[44px] gap-1.5 sm:min-h-0"
          >
            <FileSpreadsheet className="h-4 w-4" />
            {t("v2.opexGarage.actions.export")}
          </V2Button>
          {state.canCreate && (
            <V2Button
              data-testid="opex-garage-create"
              onClick={state.openCreate}
              className="min-h-[44px] gap-1.5 sm:min-h-0"
            >
              <Plus className="h-4 w-4" />
              {t("v2.opexGarage.actions.create")}
            </V2Button>
          )}
        </>
      }
      overlays={
        <>
          {state.renderDrawers((slotDrawer, slot) => (
            <OpexGarageDrawer
              state={slotDrawer}
              onClose={slot.close}
              onModeChange={slot.update}
              canUpdate={state.canUpdate}
            />
          ))}
          {state.exportOpen && (
            <OpexGarageExportDrawer
              onClose={() => state.setExportOpen(false)}
              filter={{ costGroup: costGroupOfTab(state.activeTab) }}
              tableQuery={state.tableQueries.current[state.activeTab] ?? null}
            />
          )}
          <V2ConfirmModal
            open={!!state.deleteTarget}
            title={t("v2.opexGarage.delete.title")}
            message={`${t("v2.opexGarage.delete.message")} ${state.deleteTarget?.categoryName ?? ""} (${state.deleteTarget?.period ?? ""})`}
            confirmLabel={t("v2.opexGarage.actions.delete")}
            cancelLabel={t("v2.opexGarage.drawer.cancel")}
            variant="danger"
            isLoading={state.isDeleting}
            onConfirm={() => void state.confirmDelete()}
            onCancel={() => state.setDeleteTarget(null)}
            onOpenChange={(open) => !open && state.setDeleteTarget(null)}
          />
        </>
      }
    />
  );
};
/** Thiếu quyền đọc garage thì hiện trang 403, không gọi API. */
export const OpexGarageListPage: React.FC<OpexGarageListPageProps> = (
  props,
) => (
  <V2PermissionGate
    permission={{
      collection: V2ErpResource.GARAGE,
      action: V2ErpAction.READ,
    }}
  >
    <OpexGarageListPageContent {...props} />
  </V2PermissionGate>
);
OpexGarageListPage.displayName = "OpexGarageListPage";
