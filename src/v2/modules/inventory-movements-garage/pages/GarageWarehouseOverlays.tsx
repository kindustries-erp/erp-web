import {
  StockWarehouseFormModal,
  useStockWarehouseMutations,
} from "@/v2/core/inventory-movements";
import { ProcurementBranchPicker } from "@/v2/core/procurement";
import { V2ConfirmModal } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { garageStockTransferConfig as config } from "../inventoryMovementsGarage.config";
import type { GarageWarehouseTabState } from "./GarageWarehouseTab.hook";

const K = "v2.stockWarehouses";

/** Lớp phủ của tab danh mục kho: modal thêm, sửa và xác nhận xóa */
export function GarageWarehouseOverlays({
  state,
}: {
  state: GarageWarehouseTabState;
}) {
  const { t } = useV2Translation();
  const { editing, deleting } = state;
  const { save, remove } = useStockWarehouseMutations({
    api: config.warehouses.api,
    keys: config.keys,
    t,
    onDone: () => {
      state.closeEditing();
      state.closeDeleting();
    },
  });
  return (
    <>
      <StockWarehouseFormModal
        open={Boolean(editing)}
        row={editing?.row ?? null}
        saving={save.isPending}
        onClose={state.closeEditing}
        onSubmit={(payload) =>
          save.mutate({ id: editing?.row?.id ?? null, payload })
        }
        renderBranch={(branch, onChange) => (
          <ProcurementBranchPicker
            value={branch.id}
            label={branch.name}
            viewing={false}
            onChange={onChange}
          />
        )}
      />
      <V2ConfirmModal
        open={Boolean(deleting)}
        title={t(`${K}.confirm.deleteTitle`, "Xóa kho?")}
        message={`${deleting?.name ?? ""}. ${t(
          `${K}.confirm.deleteMessage`,
          "Kho sẽ bị xóa khỏi danh mục. Kho còn hàng không xóa được.",
        )}`}
        confirmLabel={t(`${K}.actions.delete`, "Xóa kho")}
        cancelLabel={t("v2.common.cancel", "Hủy")}
        variant="danger"
        isLoading={remove.isPending}
        onConfirm={() => {
          if (deleting) remove.mutate(deleting.id);
        }}
        onCancel={state.closeDeleting}
        onOpenChange={(open) => !open && state.closeDeleting()}
      />
    </>
  );
}
