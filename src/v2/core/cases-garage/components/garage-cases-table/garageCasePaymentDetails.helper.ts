import type { GarageCaseSettlementDetail } from "../../cases";
import type { GarageCasePaymentScope } from "./GarageCaseColumns.type";

const INSURER = "BH";

/** Dòng thu/chi của phiếu ứng với ô tiền: KH và BH tách theo người nộp, tổng phải thu lấy mọi khoản thu. */
export function filterGarageCaseSettlements(
  items: GarageCaseSettlementDetail[],
  scope: GarageCasePaymentScope,
): GarageCaseSettlementDetail[] {
  return items.filter((item) => {
    if (scope === "payable") return item.settlementType === "PAYMENT";
    if (item.settlementType !== "RECEIPT") return false;
    if (scope === "insurer") return item.payerType === INSURER;
    if (scope === "customer") return item.payerType !== INSURER;
    return true;
  });
}
