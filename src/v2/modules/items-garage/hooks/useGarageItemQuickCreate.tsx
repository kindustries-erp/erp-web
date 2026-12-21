import * as React from "react";
import { GarageItemDrawer } from "@/v2/core/items-garage";
import type { DrawerAction } from "@/v2/shared/components/molecules/v2-drawer-footer";
import type { LineItemSearchPick } from "@/v2/shared/context/LineItemSearchFieldContext";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { toGarageItemPick } from "../components/garageItemPick";

/**
 * Nút "Thêm mã hàng" cho chân drawer chứng từ (ví dụ phiếu dịch vụ) và drawer tạo mã đi kèm.
 * Không có quyền tạo mã hàng garage thì không có nút. Lưu xong gọi `onCreated` với mã vừa tạo.
 */
export function useGarageItemQuickCreate(
  onCreated: (item: LineItemSearchPick) => void,
) {
  const { t } = useV2Translation();
  const canCreate = useV2HasPermission({
    collection: V2ErpResource.GARAGE_ITEMS,
    action: V2ErpAction.CREATE,
  });
  const [open, setOpen] = React.useState(false);
  const action: DrawerAction | undefined = canCreate
    ? {
        label: t("v2.itemsGarage.create", "Thêm mã hàng"),
        variant: "outline",
        onClick: () => setOpen(true),
      }
    : undefined;
  const overlay = open ? (
    <GarageItemDrawer
      open
      recordId={null}
      mode="edit"
      canUpdate={false}
      onCreated={(item) => onCreated(toGarageItemPick(item))}
      onClose={() => setOpen(false)}
    />
  ) : null;
  return { action, overlay };
}
