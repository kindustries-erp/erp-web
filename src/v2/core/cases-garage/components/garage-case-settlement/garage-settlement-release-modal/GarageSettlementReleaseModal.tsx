import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import { hasFlowErrors } from "@/v2/shared/api/flowResult";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { settlementPartyLabel } from "../garageCaseSettlement.helper";
import type { GarageSettlementLine } from "../garageCaseSettlement.type";
import type { GarageSettlementReleaseTarget } from "../garage-reconciliation-table";
import {
  GarageSettlementPreview,
  type GarageSettlementPreviewProps,
} from "../garage-settlement-preview";

const KEY = "v2.garageCaseSettlement";

export interface GarageSettlementReleaseModalProps extends Pick<
  GarageSettlementPreviewProps,
  "result" | "loading" | "failure"
> {
  line: GarageSettlementLine;
  target: GarageSettlementReleaseTarget;
  saving: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

/** Xác nhận gỡ chứng từ hoặc hủy phiếu, liệt kê mọi phần bị ảnh hưởng trước khi ghi. */
export function GarageSettlementReleaseModal({
  line,
  target,
  saving,
  onConfirm,
  onClose,
  ...preview
}: GarageSettlementReleaseModalProps) {
  const { t } = useV2Translation();
  const ready =
    !!preview.result &&
    !preview.loading &&
    !hasFlowErrors(preview.result.issues);
  return (
    <V2Modal
      open
      onOpenChange={(open) => !open && !saving && onClose()}
      title={t(`${KEY}.release.${target.kind}`, { code: target.code })}
      description={settlementPartyLabel(line, t)}
      size="md"
      // Phải nằm trên drawer.
      className="z-[700]"
      overlayClassName="z-[699]"
      footer={
        <>
          <V2Button
            size="sm"
            variant="outline"
            className="min-h-11 md:min-h-0"
            disabled={saving}
            onClick={onClose}
          >
            {t(`${KEY}.action.keep`)}
          </V2Button>
          <V2Button
            size="sm"
            variant="destructive"
            className="min-h-11 md:min-h-0"
            disabled={!ready}
            isLoading={saving}
            onClick={onConfirm}
          >
            {t(
              `${KEY}.action.${target.kind === "voucher" ? "cancelVoucher" : "release"}`,
            )}
          </V2Button>
        </>
      }
    >
      <GarageSettlementPreview
        title="confirm"
        direction={line.direction}
        {...preview}
      />
    </V2Modal>
  );
}
