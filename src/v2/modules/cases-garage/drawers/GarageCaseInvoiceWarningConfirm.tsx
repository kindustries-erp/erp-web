import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

/** Hỏi trước khi lưu phiếu đã có hóa đơn mà số khách trả sẽ đổi vì Nội bộ thanh toán. */
export function GarageCaseInvoiceWarningConfirm({
  open,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { t } = useV2Translation();
  const k = (key: string, fallback: string) =>
    t(`v2.garageCasesPage.drawer.invoiceWarning.${key}`, fallback);
  return (
    <V2ConfirmModal
      open={open}
      onOpenChange={(next) => !next && onCancel()}
      title={k("title", "Phiếu đã có hóa đơn")}
      message={k(
        "message",
        "Lưu phiếu sẽ đổi số tiền khách trả vì Nội bộ thanh toán, có thể lệch với hóa đơn đã gắn. Hóa đơn không tự sửa theo.",
      )}
      confirmLabel={k("confirm", "Vẫn lưu")}
      cancelLabel={k("cancel", "Xem lại")}
      // Phải nằm trên drawer.
      className="z-[700]"
      overlayClassName="z-[699]"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
