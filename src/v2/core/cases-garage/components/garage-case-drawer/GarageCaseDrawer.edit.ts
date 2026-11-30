import type { DrawerAction } from "@/v2/shared/components/molecules/v2-drawer-footer";
import type {
  GarageCaseDrawerEdit,
  GarageCaseDrawerSync,
} from "./GarageCaseDrawer.type";

type Translate = (key: string, fallback: string) => string;

const syncAction = (
  t: Translate,
  sync: GarageCaseDrawerSync,
): DrawerAction => ({
  label: t(
    "v2.garageCases.caseDrawer.sync.action",
    "Đồng bộ chi tiết từ KGara",
  ),
  variant: "outline",
  align: "left",
  loading: sync.syncing,
  disabled: sync.syncing || !sync.available,
  disabledReason: sync.available
    ? undefined
    : t(
        "v2.garageCases.caseDrawer.sync.unavailable",
        "Vụ việc nhập tay không có phiếu KGara để đồng bộ",
      ),
  onClick: sync.onSync,
});

/**
 * Nút ở chân drawer: đang xem thì có đồng bộ KGara; đang sửa thì có Hủy và Lưu.
 * Nút sửa trên đầu drawer bị ẩn ở mobile nên mobile có thêm nút ở chân.
 */
export function buildGarageCaseDrawerActions(
  t: Translate,
  edit: GarageCaseDrawerEdit | undefined,
  isMobile: boolean,
  sync?: GarageCaseDrawerSync,
): DrawerAction[] | undefined {
  if (edit?.editing) {
    return [
      {
        label: t("v2.common.cancel", "Hủy"),
        variant: "outline",
        disabled: edit.saving,
        onClick: edit.onCancel,
      },
      {
        label: t("v2.garageCases.caseDrawer.edit.save", "Lưu thay đổi"),
        primary: true,
        loading: edit.saving,
        disabled: edit.saving || !edit.dirty,
        onClick: edit.onSave,
      },
    ];
  }
  const actions: DrawerAction[] = sync ? [syncAction(t, sync)] : [];
  if (isMobile && edit?.onStart) {
    actions.push({
      label: t("v2.drawer.edit", "Chỉnh sửa"),
      variant: "outline",
      onClick: edit.onStart,
    });
  }
  return actions.length ? actions : undefined;
}
