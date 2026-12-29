import { FileSpreadsheet, Plus } from "lucide-react";
import { OpexCostGroup } from "@/v2/core/operating-expenses";
import { V2Button, V2ConfirmModal } from "@/v2/shared/components";
import { OpexGarageDrawer } from "../../drawers/opex-garage-drawer";
import { OpexGarageExportDrawer } from "../../drawers/opex-garage-export-drawer";
import type { OpexGarageListState } from "./OpexGarageListPage.hook";

const costGroupOfTab = (tab: string) =>
  Object.values(OpexCostGroup).find((g) => g === tab);

/** Nút header của chi phí vận hành: Xuất Excel và Thêm chi phí. Dùng chung cho trang riêng và tab nhúng. */
export function OpexGarageHeaderActions({
  state,
}: {
  state: OpexGarageListState;
}) {
  const { t } = state;
  return (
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
  );
}

/** Drawer chi phí, drawer xuất Excel và hộp xác nhận xóa. `queryKey` là khóa bảng đang mở (tab nhóm hoặc tab nhúng). */
export function OpexGarageOverlays({
  state,
  queryKey = state.activeTab,
}: {
  state: OpexGarageListState;
  queryKey?: string;
}) {
  const { t } = state;
  return (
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
          tableQuery={
            state.tableQueries.current[
              queryKey as keyof typeof state.tableQueries.current
            ] ?? null
          }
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
  );
}
