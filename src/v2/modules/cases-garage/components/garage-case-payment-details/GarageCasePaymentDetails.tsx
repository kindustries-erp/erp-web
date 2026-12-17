import {
  filterGarageCaseSettlements,
  formatGarageMoney,
  type GarageCasePaymentScope,
} from "@/v2/core/cases-garage";
import {
  V2PaymentAllocationList,
  type V2PaymentAllocationItem,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2GlobalDocumentDrawerStore } from "@/v2/shared/stores/useV2GlobalDocumentDrawerStore";
import { useCaseSettlementsQuery } from "../../api/queries/useCaseDetailQueries";

export interface GarageCasePaymentDetailsProps {
  caseId: string;
  scope: GarageCasePaymentScope;
}

const money = (value: number) => formatGarageMoney(value) ?? "";

/** Popup phiếu thu/chi của một ô tiền trong bảng phiếu dịch vụ; bấm phiếu mở drawer phiếu thu chi. */
export function GarageCasePaymentDetails({
  caseId,
  scope,
}: GarageCasePaymentDetailsProps) {
  const { t } = useV2Translation();
  const { data, isLoading, isError } = useCaseSettlementsQuery(caseId);
  const open = useV2GlobalDocumentDrawerStore((s) => s.openGlobalDocument);
  const items: V2PaymentAllocationItem[] = filterGarageCaseSettlements(
    data?.items ?? [],
    scope,
  ).map((item) => {
    const voucherId = item.cashflowVoucherId;
    return {
      id: item.id,
      code: item.receiptNumber ?? "",
      sourceLabel: t(
        "v2.garageCases.progress.noVoucher",
        "Cấn trừ không có phiếu",
      ),
      date: item.transDate,
      amount: item.amount,
      meta: [item.partnerName, item.paymentMethod].filter(Boolean).join(" · "),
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
      formatMoney={money}
    />
  );
}
