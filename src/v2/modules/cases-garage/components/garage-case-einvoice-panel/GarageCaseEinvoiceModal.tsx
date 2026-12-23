import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../garageCaseEinvoice.locale";
import { GarageCaseEinvoicePanel } from "./GarageCaseEinvoicePanel";
import { useEinvoiceModalSize } from "./useEinvoiceModalSize";

/** Phiếu đang mở hộp hóa đơn nháp từ menu dòng. */
export interface GarageCaseEinvoiceTarget {
  caseId: string;
  caseCode: string;
  licensePlate?: string | null;
}

export interface GarageCaseEinvoiceModalProps {
  target: GarageCaseEinvoiceTarget;
  onClose: () => void;
}

/** Hộp hóa đơn nháp Viettel mở từ menu dòng danh sách phiếu. */
export function GarageCaseEinvoiceModal({
  target,
  onClose,
}: GarageCaseEinvoiceModalProps) {
  const { t } = useV2Translation();
  const size = useEinvoiceModalSize(target.caseId);
  return (
    <V2Modal
      open
      onOpenChange={(open) => !open && onClose()}
      title={t("v2.garageCaseEinvoice.modalTitle")}
      description={[target.caseCode, target.licensePlate]
        .filter(Boolean)
        .join(" · ")}
      size={size}
      footer={
        <V2Button type="button" variant="outline" onClick={onClose}>
          {t("v2.garageCaseEinvoice.close")}
        </V2Button>
      }
    >
      <GarageCaseEinvoicePanel caseId={target.caseId} hideTitle />
    </V2Modal>
  );
}
