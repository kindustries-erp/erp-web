import { V2ConfirmModal, V2Text, V2Textarea } from "@/v2/shared/components";
import type { StockTransferDrawerState } from "./StockTransferDrawer.hook";

const K = "v2.stockTransfers";

/** Hỏi lại trước khi nhận hàng, hủy phiếu hoặc xóa nháp */
export function StockTransferConfirmModal({
  state: s,
}: {
  state: StockTransferDrawerState;
}) {
  const { t, confirm } = s;
  const reasonLabel = t(`${K}.confirm.cancelReason`, "Lý do hủy");
  const content = {
    receive: {
      title: t(`${K}.confirm.receiveTitle`, "Xác nhận đã nhận hàng?"),
      message: t(
        `${K}.confirm.receiveMessage`,
        "Hàng sẽ vào kho của chi nhánh nhận và ghi bút toán giữa hai chi nhánh.",
      ),
      label: t(`${K}.actions.receive`, "Xác nhận đã nhận"),
    },
    cancel: {
      title: t(`${K}.confirm.cancelTitle`, "Hủy phiếu điều chuyển?"),
      message: (
        <div className="space-y-2">
          <V2Text>
            {t(`${K}.confirm.cancelMessage`, "Hàng sẽ được trả về kho gửi.")}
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
  }[confirm ?? "receive"];

  return (
    <V2ConfirmModal
      open={confirm !== null}
      title={content.title}
      message={content.message}
      confirmLabel={content.label}
      cancelLabel={t("v2.common.close", "Đóng")}
      variant={confirm === "receive" ? "primary" : "danger"}
      className="z-[700]"
      overlayClassName="z-[699]"
      onConfirm={s.runConfirm}
      onCancel={s.closeConfirm}
      onOpenChange={(next) => !next && s.closeConfirm()}
    />
  );
}
