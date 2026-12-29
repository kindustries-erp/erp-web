import {
  GarageCaseDocumentKind,
  type GarageCaseDocumentRef,
  type GarageSettlementDocumentRef,
} from "@/v2/core/cases-garage";
import {
  useCaseLinkedInvoicesQuery,
  useCaseSettlementsQuery,
} from "../../api/queries/useCaseDetailQueries";

/** Hàm mở chứng từ của một khoản; `undefined` khi phiếu không có bản xem của chứng từ đó. */
export function useSettlementDocuments(
  caseId: string,
  onOpen: (document: GarageCaseDocumentRef) => void,
) {
  const settlements = useCaseSettlementsQuery(caseId).data?.items ?? [];
  const invoices = useCaseLinkedInvoicesQuery(caseId).data?.items ?? [];

  return ({ kind, id }: GarageSettlementDocumentRef) => {
    if (kind === "invoice") {
      const record = invoices.find((i) => i.invoiceId === id);
      return (
        record &&
        (() => onOpen({ kind: GarageCaseDocumentKind.INVOICE, record }))
      );
    }
    const record = settlements.find(
      (s) =>
        (kind === "voucher" ? s.cashflowVoucherId : s.bankTransactionId) === id,
    );
    return (
      record &&
      (() => onOpen({ kind: GarageCaseDocumentKind.SETTLEMENT, record }))
    );
  };
}
