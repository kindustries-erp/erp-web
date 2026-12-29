import type { DrawerAction } from "@/v2/shared/components";
import type { StockTransferStep } from "../domain/stockTransfer";
import type { StockTransferDrawerState } from "./StockTransferDrawer.hook";

const K = "v2.stockTransfers.actions";
const STEP_FALLBACK: Record<StockTransferStep, string> = {
  post: "Ghi sổ",
  send: "Gửi hàng",
  receive: "Xác nhận đã nhận",
};

/** Nút chân drawer phiếu điều chuyển. Xem: Xóa nháp | Hủy phiếu | bước kế tiếp | Đóng. Sửa: Hủy | Lưu nháp */
export function buildStockTransferActions(
  s: StockTransferDrawerState,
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
  if (s.step) {
    actions.push({
      label: t(`${K}.${s.step}`, STEP_FALLBACK[s.step]),
      onClick: s.goNext,
      primary: true,
      loading: s.advancing,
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
