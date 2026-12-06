import { formatGarageMoney } from "../../cases/garageCaseMoney.format";

/** Số công nợ của một phiếu DV để hiện trong ô chọn và khối chi tiết. Null là chưa có dữ liệu. */
export interface GarageVoucherCaseDebtFacts {
  customerReceivable?: number | null;
  insurerReceivable?: number | null;
  payableAmount?: number | null;
}

type Tr = (key: string, params?: Record<string, string>) => string;

/** Dòng tóm tắt "Phải thu BH x · KH y · Phải trả z", bỏ phần không có số; không có gì thì `undefined`. */
export function garageVoucherCaseDebtDetail(
  tr: Tr,
  facts: GarageVoucherCaseDebtFacts,
): string | undefined {
  const parts = [
    facts.insurerReceivable != null
      ? tr("debtInsurer", { value: formatGarageMoney(facts.insurerReceivable) })
      : null,
    facts.customerReceivable != null
      ? tr("debtCustomer", {
          value: formatGarageMoney(facts.customerReceivable),
        })
      : null,
    facts.payableAmount != null
      ? tr("debtPayable", { value: formatGarageMoney(facts.payableAmount) })
      : null,
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : undefined;
}
