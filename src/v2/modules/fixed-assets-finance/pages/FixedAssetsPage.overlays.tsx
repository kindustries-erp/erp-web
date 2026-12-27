import {
  AssetCategoryModal,
  AssetCountCreateModal,
  AssetCountDrawer,
  AssetDrawer,
  OpeningAssetDrawer,
  OpeningImportDrawer,
} from "@/v2/core/fixed-assets";
import { ProcurementReasonModal } from "@/v2/core/procurement";
import { V2ConfirmModal } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { AssetSlot, FixedAssetsPageState } from "./FixedAssetsPage.hook";

function SlotDrawer({
  slot,
  state,
  onClose,
}: {
  slot: AssetSlot;
  state: FixedAssetsPageState;
  onClose: () => void;
}) {
  const permission = {
    canUpdate: state.can.update,
    canDelete: state.can.remove,
  };
  switch (slot.kind) {
    case "asset":
      return (
        <AssetDrawer
          assetId={slot.id}
          initialMode={slot.mode}
          {...permission}
          onClose={onClose}
        />
      );
    case "count":
      return (
        <AssetCountDrawer countId={slot.id} {...permission} onClose={onClose} />
      );
    case "opening":
      return <OpeningAssetDrawer branchId={state.branchId} onClose={onClose} />;
    default:
      return <OpeningImportDrawer onClose={onClose} />;
  }
}

/** Drawer và hộp thoại của trang tài sản. */
export function FixedAssetsOverlays({
  state,
}: {
  state: FixedAssetsPageState;
}) {
  const { a } = state;
  const { t } = useV2Translation();
  return (
    <>
      {state.drawers.renderSlots((slot, controls) => (
        <SlotDrawer slot={slot} state={state} onClose={controls.close} />
      ))}
      {state.creatingCount && (
        <AssetCountCreateModal
          branchId={state.branchId}
          onClose={() => state.setCreatingCount(false)}
          onCreated={(id) => {
            state.setCreatingCount(false);
            state.openCount(id);
          }}
        />
      )}
      <ProcurementReasonModal
        open={Boolean(state.cancelling)}
        title={a("movement.cancelTitle", {
          no: state.cancelling?.movementNo ?? "",
        })}
        isLoading={state.cancelMovement.isPending}
        onCancel={() => state.setCancelling(null)}
        onConfirm={(reason) => state.cancelMovement.mutate(reason)}
      />
      <AssetCategoryModal
        open={Boolean(state.category)}
        row={state.category?.row ?? null}
        saving={state.saveCategory.isPending}
        onClose={() => state.setCategory(null)}
        onSubmit={(form) => state.saveCategory.mutate(form)}
      />
      <V2ConfirmModal
        open={Boolean(state.removing)}
        variant="danger"
        title={a("category.removeTitle", { name: state.removing?.name ?? "" })}
        message={a("category.removeMessage")}
        confirmLabel={a("category.remove")}
        cancelLabel={t("v2.common.cancel", "Hủy")}
        isLoading={state.removeCategory.isPending}
        onConfirm={() => {
          if (state.removing) state.removeCategory.mutate(state.removing.id);
        }}
        onCancel={() => state.setRemoving(null)}
      />
    </>
  );
}
