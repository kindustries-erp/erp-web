import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

/** Hỏi trước khi bỏ bản nháp để sang phiếu khác. */
export function GarageCaseDiscardConfirm({
  open,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { t } = useV2Translation();
  return (
    <V2ConfirmModal
      open={open}
      onOpenChange={(next) => !next && onCancel()}
      title={t(
        "v2.garageCasesPage.drawer.discard.title",
        "Bỏ thay đổi chưa lưu?",
      )}
      message={t(
        "v2.garageCasesPage.drawer.discard.message",
        "Phiếu đang mở còn thay đổi chưa lưu. Mở phiếu khác sẽ bỏ các thay đổi này.",
      )}
      confirmLabel={t(
        "v2.garageCasesPage.drawer.discard.confirm",
        "Bỏ thay đổi",
      )}
      cancelLabel={t(
        "v2.garageCasesPage.drawer.discard.cancel",
        "Tiếp tục sửa",
      )}
      variant="danger"
      // Phải nằm trên drawer.
      className="z-[700]"
      overlayClassName="z-[699]"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
