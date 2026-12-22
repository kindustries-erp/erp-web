import type { DrawerAction } from "@/v2/shared/components";
import type { StockIssueDrawerState } from "./StockIssueDrawer.hook";

const K = "v2.inventoryMovements.issue.actions";

/** Nút chân drawer phiếu xuất. Xem: Xóa nháp | Hủy phiếu | Ghi sổ | Đóng. Sửa: Hủy | Lưu nháp */
export function buildStockIssueActions(
  s: StockIssueDrawerState,
  onClose: () => void,
): DrawerAction[] {
  const { t } = s;
  if (!s.viewing) {
    return [
      {
        label: t("v2.common.cancel", "Hủy"),
        onClick: s.cancelEdit,
        variant: "outline",
        disabled: s.saving,
      },
      {
        label: t(`${K}.save`, "Lưu nháp"),
        onClick: s.submit,
        primary: true,
        loading: s.saving,
        disabled: s.saving,
      },
    ];
  }
  const actions: DrawerAction[] = [];
  if (s.canDelete) {
    actions.push({
      label: t(`${K}.delete`, "Xóa nháp"),
      onClick: () => s.openConfirm("delete"),
      variant: "outline",
      align: "left",
      disabled: s.busy,
    });
  }
  if (s.canCancel) {
    actions.push({
      label: t(`${K}.cancel`, "Hủy phiếu"),
      onClick: () => s.openConfirm("cancel"),
      variant: "outline",
      loading: s.cancelling,
      disabled: s.busy,
    });
  }
  if (s.canPost) {
    actions.push({
      label: t(`${K}.post`, "Ghi sổ"),
      onClick: s.post,
      primary: true,
      loading: s.posting,
      disabled: s.busy,
    });
  }
  actions.push({
    label: t("v2.common.close", "Đóng"),
    onClick: onClose,
    variant: "outline",
  });
  return actions;
}
