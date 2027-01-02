import type { GarageCasePayerMoneySplit } from "../../cases";

const r2 = (v: number) => Math.round((v + Number.EPSILON) * 100) / 100;
/** Lệch làm tròn 1 đồng vẫn coi là khớp, như phía API. */
const MONEY_TOLERANCE = 1;

/** Đã TT, Còn phải TT, Thu dư của một bên hoặc cả phiếu; không bao giờ âm. */
export interface GaragePrintPayment {
  paid: number;
  remaining: number;
  over: number;
}

/** Bên là null khi phiếu đã thu mà không biết chắc bên nào trả: chỉ in số cả phiếu. */
export interface GaragePrintPayments {
  customer: GaragePrintPayment | null;
  insurer: GaragePrintPayment | null;
  total: GaragePrintPayment;
}

export interface GaragePrintPaymentInput {
  insured: boolean;
  /** Số phải trả đang in ở dòng Tổng cộng. */
  due: { customer: number; insurer: number; total: number };
  paid: number;
  payerCollection?: GarageCasePayerMoneySplit | null;
}

/** Tính trên một số tổng: thu quá thì còn lại bằng 0, phần quá là thu dư. */
export const garageWholePayment = (
  due: number,
  paid: number,
): GaragePrintPayment => ({
  paid,
  remaining: r2(Math.max(due - paid, 0)),
  over: r2(Math.max(paid - Math.max(due, 0), 0)),
});

/**
 * Quyết toán lệnh xe thường: Nội bộ thanh toán coi là tiền đã trả. Khoản này vốn đã trừ khỏi Tổng cộng nên cộng lại
 * vào cả Tổng cộng và Đã TT; Còn phải TT và Thu dư không đổi. Cùng quy tắc với `internalPaidAsPayment` phía API.
 */
export const garageInternalPaidAsPayment = <
  T extends { internalPaid: number; total: number; paid: number },
>(
  totals: T,
): T => ({
  ...totals,
  internalPaid: 0,
  total: r2(totals.total + totals.internalPaid),
  paid: r2(totals.paid + totals.internalPaid),
});

const near = (a: number, b: number) => Math.abs(a - b) <= MONEY_TOLERANCE;

/**
 * Tiền đã trả theo từng bên. Cùng quy tắc với Excel phía API (`repair-quote-payment.model.ts`), sửa một bên
 * phải sửa bên kia. Xe thường: khách trả toàn bộ. Xe bảo hiểm: theo sổ công nợ khi số phải thu từng bên khớp
 * số đang in, vì người trả ghi trên phiếu thu cũ có thể sai; đang sửa phiếu thì số in khác sổ nên chỉ có số cả phiếu.
 */
export function buildGaragePrintPayments({
  insured,
  due,
  paid,
  payerCollection,
}: GaragePrintPaymentInput): GaragePrintPayments {
  const total = garageWholePayment(due.total, paid);
  if (!insured)
    return { customer: total, insurer: garageWholePayment(0, 0), total };
  if (paid === 0)
    return {
      customer: garageWholePayment(due.customer, 0),
      insurer: garageWholePayment(due.insurer, 0),
      total,
    };
  if (
    !payerCollection ||
    !near(payerCollection.customer.due, due.customer) ||
    !near(payerCollection.insurer.due, due.insurer)
  )
    return { customer: null, insurer: null, total };
  const { customer, insurer } = payerCollection;
  return {
    customer: {
      paid: customer.paid,
      remaining: customer.outstanding,
      over: customer.overCollected,
    },
    insurer: {
      paid: insurer.paid,
      remaining: insurer.outstanding,
      over: insurer.overCollected,
    },
    total: {
      paid,
      remaining: r2(customer.outstanding + insurer.outstanding),
      over: r2(customer.overCollected + insurer.overCollected),
    },
  };
}

/** Dòng Thu dư chỉ in khi làm tròn đồng vẫn còn dư. */
export const hasGarageOverPayment = (payment: GaragePrintPayment) =>
  Math.round(payment.over) > 0;
