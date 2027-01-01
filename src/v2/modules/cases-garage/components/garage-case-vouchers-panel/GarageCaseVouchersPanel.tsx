import {
  GarageCaseVoucherList,
  type GarageCaseVoucherContext,
} from "@/v2/core/cases-garage";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useCaseVouchersQuery } from "../../api/queries/useCaseVouchers";
import { GarageCaseVoucherCreateButton } from "./GarageCaseVoucherCreateButton";

export interface GarageCaseVouchersPanelProps {
  caseId: string;
  /** Có thì mới tạo phiếu được (cần mã phiếu, biển số, khách để điền sẵn). */
  context?: GarageCaseVoucherContext;
}

/** Phiếu thu chi garage V2 của phiếu dịch vụ, cho người không xem được bảng đối soát theo khoản. */
export function GarageCaseVouchersPanel({
  caseId,
  context,
}: GarageCaseVouchersPanelProps) {
  const { t } = useV2Translation();
  const vouchers = useCaseVouchersQuery(caseId);

  if (vouchers.error && !vouchers.data) {
    return (
      <V2Text variant="caption" color="destructive" role="alert">
        {t("v2.garageCaseVouchers.loadFailed")}
      </V2Text>
    );
  }

  // Đang tải thì chưa hiện, tránh báo "chưa có phiếu" sai trong lúc chờ.
  if (vouchers.isPending) return null;

  return (
    <GarageCaseVoucherList
      items={vouchers.data?.items ?? []}
      outstanding={context?.outstanding}
      actions={
        <GarageCaseVoucherCreateButton caseId={caseId} context={context} />
      }
      data-testid="garage-case-vouchers"
    />
  );
}
