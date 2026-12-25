import { V2ConfirmModal, V2Text, V2Textarea } from "@/v2/shared/components";
import type { StockIssueDrawerState } from "./StockIssueDrawer.hook";

const K = "v2.inventoryMovements.issue";
const W = "v2.stockWarehouses";

/** Hỏi lại trước khi hủy phiếu, xóa nháp, hoặc đổi kho của phiếu dịch vụ */
export function StockIssueConfirmModal({
  state: s,
}: {
  state: StockIssueDrawerState;
}) {
  const { t, confirm } = s;
  const reasonLabel = t(`${K}.confirm.cancelReason`, "Lý do hủy");
  const content = {
    cancel: {
      title: t(`${K}.confirm.cancelTitle`, "Hủy phiếu xuất kho?"),
      message: (
        <div className="space-y-2">
          <V2Text>
            {t(
              `${K}.confirm.cancelMessage`,
              "Hàng đã xuất sẽ được nhập lại kho. Thao tác này không hoàn tác được.",
            )}
          </V2Text>
          <V2Textarea
            aria-label={reasonLabel}
            placeholder={reasonLabel}
            value={s.reason}
            onChange={(e) => s.setReason(e.target.value)}
          />
        </div>
      ),
      label: t(`${K}.actions.cancel`, "Hủy phiếu"),
    },
    delete: {
      title: t(`${K}.confirm.deleteTitle`, "Xóa phiếu nháp?"),
      message: t(
        `${K}.confirm.deleteMessage`,
        "Phiếu nháp sẽ bị xóa khỏi danh sách.",
      ),
      label: t(`${K}.actions.delete`, "Xóa nháp"),
    },
    warehouse: {
      title: t(`${W}.confirm.changeTitle`, "Đổi kho xuất?"),
      message: `${
        s.nextWarehouse?.name ??
        t(`${W}.pickingDefault`, "Tự lấy kho xưởng, thiếu thì kho chính")
      }. ${t(
        `${W}.confirm.changeMessage`,
        "Kho này đủ hàng thì phiếu được ghi sổ và trừ tồn ngay.",
      )}`,
      label: t(`${W}.actions.change`, "Đổi kho"),
    },
  }[confirm ?? "cancel"];

  return (
    <V2ConfirmModal
      open={confirm !== null}
      title={content.title}
      message={content.message}
      confirmLabel={content.label}
      cancelLabel={t("v2.common.close", "Đóng")}
      variant={confirm === "warehouse" ? "primary" : "danger"}
      className="z-[700]"
      overlayClassName="z-[699]"
      onConfirm={s.runConfirm}
      onCancel={s.closeConfirm}
      onOpenChange={(next) => !next && s.closeConfirm()}
    />
  );
}
