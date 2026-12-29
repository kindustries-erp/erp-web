import {
  GarageSettlementReleaseModal,
  type GarageReleaseRequest,
  type GarageSettlementLine,
  type GarageSettlementReleaseTarget,
} from "@/v2/core/cases-garage";
import { useSettlementCommand } from "./useSettlementCommand";

const releaseRequest = (
  debtId: string,
  target: GarageSettlementReleaseTarget,
): GarageReleaseRequest =>
  target.kind === "invoice"
    ? { debtId, allocationIds: [target.allocationId] }
    : {
        debtId,
        voucherId: target.voucher.id,
        ...(target.kind === "voucher" ? { cancelVoucher: true } : {}),
      };

/** Gỡ sao kê, gỡ hóa đơn hoặc hủy phiếu của một khoản: chạy thử để liệt kê ảnh hưởng rồi mới ghi. */
export function GarageCaseReleaseDialog({
  caseId,
  line,
  target,
  onClose,
}: {
  caseId: string;
  line: GarageSettlementLine;
  target: GarageSettlementReleaseTarget;
  onClose: () => void;
}) {
  const { submit, ...command } = useSettlementCommand(
    caseId,
    { kind: "release", request: releaseRequest(line.debtId, target) },
    target.kind === "voucher" ? "cancelled" : "released",
    onClose,
  );
  return (
    <GarageSettlementReleaseModal
      line={line}
      target={target}
      {...command}
      onConfirm={submit}
      onClose={onClose}
    />
  );
}
