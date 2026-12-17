import type { DebtDirection, DebtGroupBy, DebtPartyKey } from "@/v2/core/debts";
import {
  V2PaymentAllocationList,
  type V2PaymentAllocationItem,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2GlobalDocumentDrawerStore } from "@/v2/shared/stores/useV2GlobalDocumentDrawerStore";
import { useDebtGroupAllocationsQuery } from "../../api/queries/useDebtsGarageQueries";

export interface DebtGroupPaymentDetailsProps {
  direction: DebtDirection;
  groupBy: DebtGroupBy;
  groupKey: string;
  party: DebtPartyKey;
  /** Có thì chỉ hiện phiếu phân bổ vào phiếu DV này (bảng phiếu trong drawer nhóm). */
  caseId?: string | null;
}

/** Popup phiếu thu/chi của ô theo bên trong bảng công nợ; bấm phiếu mở drawer phiếu thu chi. */
export function DebtGroupPaymentDetails({
  direction,
  groupBy,
  groupKey,
  party,
  caseId,
}: DebtGroupPaymentDetailsProps) {
  const { t } = useV2Translation();
  const { data, isLoading, isError } = useDebtGroupAllocationsQuery(
    direction,
    groupBy,
    groupKey,
    party,
  );
  const open = useV2GlobalDocumentDrawerStore((s) => s.openGlobalDocument);
  const rows = caseId ? (data ?? []).filter((a) => a.caseId === caseId) : data;
  const items: V2PaymentAllocationItem[] = (rows ?? []).map((a) => {
    const voucherId = a.voucherId;
    return {
      id: a.allocationId,
      code: a.voucherCode,
      sourceLabel: t("v2.debts.fields.noVoucher", "Phân bổ không có phiếu"),
      date: a.transDate,
      amount: a.amount,
      meta: [a.caseCode, a.partnerName, a.paymentMethod]
        .filter(Boolean)
        .join(" · "),
      onOpen: voucherId
        ? () => open({ docType: "cashflow_voucher", recordId: voucherId })
        : undefined,
    };
  });
  return (
    <V2PaymentAllocationList
      items={items}
      isLoading={isLoading}
      isError={isError}
    />
  );
}
