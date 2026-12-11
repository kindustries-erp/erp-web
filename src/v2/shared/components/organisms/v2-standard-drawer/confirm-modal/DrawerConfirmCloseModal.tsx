import React from "react";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

interface DrawerConfirmCloseModalProps {
  open: boolean;
  intent?: "close" | "cancelEdit";
  onConfirm: () => void;
  onCancel: () => void;
}

export const DrawerConfirmCloseModal: React.FC<
  DrawerConfirmCloseModalProps
> = ({ open, intent = "close", onConfirm, onCancel }) => {
  const { t } = useV2Translation();
  const isCancelEdit = intent === "cancelEdit";
  return (
    <V2ConfirmModal
      open={open}
      onOpenChange={(v) => !v && onCancel()}
      title={
        isCancelEdit
          ? t("v2.drawer.cancelEditConfirmTitle", "Xác nhận hủy chỉnh sửa")
          : t("v2.drawer.closeConfirmTitle", "Xác nhận đóng biểu mẫu")
      }
      message={
        isCancelEdit
          ? t(
              "v2.drawer.cancelEditConfirmDesc",
              "Các thay đổi chưa lưu sẽ bị hủy khi quay lại chế độ xem. Bạn có muốn tiếp tục?",
            )
          : t(
              "v2.drawer.closeConfirmDesc",
              "Biểu mẫu đang ở chế độ chỉnh sửa. Bạn có chắc chắn muốn đóng và hủy các thay đổi chưa lưu?",
            )
      }
      confirmLabel={
        isCancelEdit
          ? t("v2.drawer.discardChanges", "Quay lại chế độ xem")
          : t("v2.drawer.closeWithoutSaving", "Đóng không lưu")
      }
      cancelLabel={t("v2.drawer.continueEdit", "Tiếp tục chỉnh sửa")}
      variant="danger"
      // Hộp xác nhận phải nằm trên mọi drawer đang xếp chồng (drawer xếp chồng tối đa ~600)
      className="z-[700]"
      overlayClassName="z-[699]"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
};
