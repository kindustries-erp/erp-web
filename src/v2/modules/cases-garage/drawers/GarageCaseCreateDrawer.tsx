import { ClipboardPlus } from "lucide-react";
import {
  GarageCaseEntryView,
  type GarageCaseDetail,
} from "@/v2/core/cases-garage";
import {
  V2DrawerMode,
  V2DrawerSize,
  V2StandardDrawer,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useGarageCaseCreate } from "../hooks/useGarageCaseCreate";

/**
 * Phiếu ảo cho form nhập liệu: phiếu ERP (SĐT bắt buộc, không khóa field nào), chưa có dòng.
 * Form chỉ đọc `origin`, `overriddenFields`, `services`.
 */
const NEW_RECORD = {
  origin: "NATIVE",
  overriddenFields: [],
  services: [],
} as unknown as GarageCaseDetail;

export interface GarageCaseCreateDrawerProps {
  /** Phiếu tiếp nhận để điền sẵn và gắn khi lưu; null là phiếu độc lập. */
  fromReception: string | null;
  onClose: () => void;
  /** Lưu xong: mở phiếu vừa tạo. */
  onCreated: (caseId: string) => void;
}

/**
 * Drawer tạo phiếu dịch vụ, luôn ở chế độ tạo mới. Đầu phiếu gọn (biển số, tên, SĐT trước;
 * thông tin ít dùng thu vào "Thông tin khác") để bảng hạng mục nằm ngay bên dưới.
 */
export function GarageCaseCreateDrawer({
  fromReception,
  onClose,
  onCreated,
}: GarageCaseCreateDrawerProps) {
  const { t } = useV2Translation();
  const c = useGarageCaseCreate(fromReception, onCreated);
  const title = t("v2.garageCasesPage.create.title", "Phiếu dịch vụ mới");

  return (
    <V2StandardDrawer
      id="garage-case-create"
      open
      onClose={onClose}
      icon={<ClipboardPlus className="h-4 w-4" />}
      title={title}
      subtitle={
        c.receptionNo
          ? t("v2.garageCasesPage.create.fromReception", {
              defaultValue: "Từ phiếu tiếp nhận {{no}}",
              no: c.receptionNo,
            })
          : t(
              "v2.garageCasesPage.create.hint",
              "Nhập biển số, khách hàng và hạng mục rồi bấm Lưu",
            )
      }
      size={V2DrawerSize.LG}
      mode={V2DrawerMode.EDIT}
      loading={c.loading}
      error={c.loadError}
      confirmOnClose={c.dirty}
      actions={[
        {
          label: t("v2.garageCasesPage.create.cancel", "Hủy"),
          variant: "outline",
          onClick: onClose,
        },
        {
          label: t("v2.garageCasesPage.create.save", "Lưu"),
          variant: "primary",
          loading: c.saving,
          disabled: !c.form,
          onClick: c.save,
        },
      ]}
    >
      {c.form ? (
        <div data-testid="garage-case-create-drawer">
          <GarageCaseEntryView record={NEW_RECORD} form={c.form} />
        </div>
      ) : null}
    </V2StandardDrawer>
  );
}
