import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { GarageItemGroupDrawer } from "@/v2/core/items-garage";
import type { useGarageItemGroupsTab } from "./GarageItemGroupsTab.hook";

interface Props {
  groups: ReturnType<typeof useGarageItemGroupsTab>;
  canUpdate: boolean;
  t: (key: string, fallback?: string) => string;
}

/** Drawer và modal xác nhận xóa của tab nhóm hàng */
export function GarageItemGroupOverlays({ groups, canUpdate, t }: Props) {
  const target = groups.deleteTarget;
  return (
    <>
      {groups.drawer && (
        <GarageItemGroupDrawer
          open
          group={groups.drawer.group}
          canUpdate={canUpdate}
          onClose={groups.closeDrawer}
        />
      )}
      <V2ConfirmModal
        open={Boolean(target)}
        title={t("v2.itemsGarage.delete.title", "Xác nhận xóa")}
        message={
          target
            ? `${t("v2.itemsGarage.groups.deleteMessage", "Xóa nhóm hàng")} ${target.groupCode}?`
            : ""
        }
        confirmLabel={t("v2.itemsGarage.actions.delete", "Xóa")}
        cancelLabel={t("v2.common.cancel", "Hủy")}
        variant="danger"
        isLoading={groups.remove.isPending}
        onConfirm={() => {
          if (target) groups.remove.mutate(target.id);
        }}
        onCancel={() => groups.setDeleteTarget(null)}
        onOpenChange={(open) => !open && groups.setDeleteTarget(null)}
      />
    </>
  );
}
