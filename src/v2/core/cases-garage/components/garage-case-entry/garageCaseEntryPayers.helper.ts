import type { GarageCaseQuoteDraft } from "./garageCaseEntryQuote.helper";
import type { GarageCaseSummaryFigures } from "./garageCaseEntrySummary.helper";

const r2 = (v: number) => Math.round((v + Number.EPSILON) * 100) / 100;
const amount = (value: string | number | null) =>
  typeof value === "number" ? value : 0;

export interface GarageCasePayerFigures {
  /** Luôn bằng `total − tax`, để các dòng cộng lại đúng bằng tổng. */
  preTax: number;
  tax: number;
  total: number;
}

export interface GarageCasePayersFigures {
  /** Thuế suất (%) để đổi số trước thuế người dùng nhập ra số sau thuế được lưu. */
  taxRate: number;
  insurer: GarageCasePayerFigures;
  /** `difference`: phần trước thuế nằm ngoài miễn thường và chế tài, do phiếu KGara giữ số phân bổ đã lưu. */
  customer: GarageCasePayerFigures & { difference: number };
}

const payer = (total: number, tax: number): GarageCasePayerFigures => ({
  preTax: r2(total - tax),
  tax: r2(tax),
  total,
});

/**
 * Các khoản của từng bên trả trên xe bảo hiểm. Phiếu ERP lấy thẳng số của `computeGarageCaseEntrySummary`. Phiếu KGara
 * chỉ lưu số sau thuế của từng bên nên đổi về trước thuế theo thuế suất bình quân của phiếu, như bản in Quyết toán.
 */
export function computeGarageCasePayers(
  s: GarageCaseSummaryFigures,
  values: Pick<GarageCaseQuoteDraft, "deductibleAmount" | "penaltyAmount">,
): GarageCasePayersFigures {
  const collectable = s.afterDiscount - s.internalPaid;
  const ratio = collectable > 0 ? Math.max(s.totalWithTax / collectable, 1) : 1;
  const taxOf = (total: number, tax: number) =>
    s.fromKgara ? total - total / ratio : tax;
  /** Các khoản khách chịu sau khi trừ nội bộ thanh toán. */
  const deductions =
    amount(values.deductibleAmount) +
    amount(values.penaltyAmount) -
    s.internalPaid;
  const customer = payer(
    s.customerAfterTax,
    taxOf(s.customerAfterTax, s.customerTax),
  );
  const difference = r2(customer.preTax - deductions);
  // Lệch dưới 1 đồng là do làm tròn khi đổi thuế: dồn vào tiền thuế, không coi là chênh lệch.
  const rounding = Math.abs(difference) < 1;
  return {
    taxRate: s.fromKgara ? (ratio - 1) * 100 : s.insurerRate,
    insurer: payer(s.insurerAfterTax, taxOf(s.insurerAfterTax, s.insurerTax)),
    customer: rounding
      ? {
          ...payer(s.customerAfterTax, s.customerAfterTax - deductions),
          difference: 0,
        }
      : { ...customer, difference },
  };
}
