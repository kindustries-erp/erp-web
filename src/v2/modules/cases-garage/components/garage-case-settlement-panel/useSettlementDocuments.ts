import {
  GarageCaseDocumentKind,
  type GarageCaseDocumentRef,
  type GarageSettlementDocumentRef,
} from "@/v2/core/cases-garage";
import {
  useCaseLinkedInvoicesQuery,
  useCaseSettlementsQuery,
} from "../../api/queries/useCaseDetailQueries";

const node = (
  docType: "INVOICE" | "BANK_TXN",
  { id, code, source }: GarageSettlementDocumentRef,
): GarageCaseDocumentRef => ({
  kind: GarageCaseDocumentKind.NODE,
  node: {
    id,
    docType,
    docNo: code,
    title: code,
    isCurrent: false,
    depth: 1,
    hasPermission: true,
    restricted: false,
    requiredResource: "",
    metadata: { sourceType: source },
  },
});

/**
 * Hàm mở chứng từ của một dòng đối soát. Sao kê và hóa đơn luôn mở được vì API chỉ trả khi có quyền xem; phiếu thu
 * chi chỉ mở được khi có trong danh sách cấn trừ của phiếu dịch vụ, không thì `undefined`.
 */
export function useSettlementDocuments(
  caseId: string,
  onOpen: (document: GarageCaseDocumentRef) => void,
) {
  const settlements = useCaseSettlementsQuery(caseId).data?.items ?? [];
  const invoices = useCaseLinkedInvoicesQuery(caseId).data?.items ?? [];

  return (ref: GarageSettlementDocumentRef) => {
    if (ref.kind === "invoice") {
      const record = invoices.find((i) => i.invoiceId === ref.id);
      return () =>
        onOpen(
          record
            ? { kind: GarageCaseDocumentKind.INVOICE, record }
            : node("INVOICE", ref),
        );
    }
    if (ref.kind === "statement") return () => onOpen(node("BANK_TXN", ref));
    const record = settlements.find((s) => s.cashflowVoucherId === ref.id);
    return (
      record &&
      (() => onOpen({ kind: GarageCaseDocumentKind.SETTLEMENT, record }))
    );
  };
}
