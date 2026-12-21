import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { GarageCaseLineSet } from "../../cases";
import "./garageCaseInvoiceLines.locale";

/** Việc cần chọn bộ dòng: in báo giá A4 hay xuất Excel báo giá. */
export enum GarageCaseLineSetPurpose {
  PRINT = "print",
  EXCEL = "excel",
}

export interface GarageCaseLineSetModalProps {
  open: boolean;
  purpose: GarageCaseLineSetPurpose;
  /** Đang tải dòng hóa đơn để in: khóa nút. */
  loading?: boolean;
  onChoose: (lineSet: GarageCaseLineSet) => void;
  onCancel: () => void;
}

/** Hỏi in hoặc xuất báo giá theo dịch vụ thực làm hay dịch vụ xuất hóa đơn (phiếu bật hạng mục hóa đơn riêng). */
export function GarageCaseLineSetModal({
  open,
  purpose,
  loading = false,
  onChoose,
  onCancel,
}: GarageCaseLineSetModalProps) {
  const { t } = useV2Translation();
  const k = (key: string, fallback: string) =>
    t(`v2.garageCaseInvoiceLines.lineSet.${key}`, fallback);
  return (
    <V2Modal
      open={open}
      onOpenChange={(next) => !next && onCancel()}
      title={k("title", "Chọn loại dịch vụ")}
      size="sm"
      // Phải nằm trên drawer.
      className="z-[700]"
      overlayClassName="z-[699]"
      footer={
        <div
          className="flex flex-wrap justify-end gap-2"
          data-testid="garage-case-line-set-modal"
        >
          <V2Button size="sm" variant="ghost" onClick={onCancel}>
            {t("v2.common.cancel", "Hủy")}
          </V2Button>
          <V2Button
            size="sm"
            variant="outline"
            disabled={loading}
            onClick={() => onChoose(GarageCaseLineSet.ACTUAL)}
          >
            {k("actual", "Dịch vụ thực làm")}
          </V2Button>
          <V2Button
            size="sm"
            isLoading={loading}
            disabled={loading}
            onClick={() => onChoose(GarageCaseLineSet.INVOICE)}
          >
            {k("invoice", "Dịch vụ xuất hóa đơn")}
          </V2Button>
        </div>
      }
    >
      <V2Text variant="body-sm">
        {purpose === GarageCaseLineSetPurpose.EXCEL
          ? k(
              "messageExcel",
              "Phiếu đang xuất hóa đơn theo hạng mục riêng. Chọn bộ dịch vụ để xuất Excel báo giá.",
            )
          : k(
              "messagePrint",
              "Phiếu đang xuất hóa đơn theo hạng mục riêng. Chọn bộ dịch vụ để in báo giá.",
            )}
      </V2Text>
    </V2Modal>
  );
}
