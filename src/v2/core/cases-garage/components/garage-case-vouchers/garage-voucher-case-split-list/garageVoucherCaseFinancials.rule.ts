import type { GarageVoucherCaseSplitItem } from "../garageVoucherCaseSplit.rule";

const known = (v: number | null | undefined): v is number =>
  v != null && Number.isFinite(v);

/**
 * Số "đã thu" và "đã trả" của phiếu DV, tính từ số API trả sẵn (API chưa tách riêng).
 * Đã thu = phải thu BH + KH − còn phải thu; đã trả = phải trả − còn phải trả. Thiếu số liệu thì `null`, không âm.
 */
export function garageVoucherCaseSettled(
  item: Pick<
    GarageVoucherCaseSplitItem,
    | "insurerReceivable"
    | "customerReceivable"
    | "balance"
    | "payableAmount"
    | "remainingPayable"
  >,
): { collected: number | null; paid: number | null } {
  const { insurerReceivable: bh, customerReceivable: kh, balance } = item;
  const { payableAmount: payable, remainingPayable: remaining } = item;
  return {
    collected:
      known(bh) && known(kh) && known(balance)
        ? Math.max(0, bh + kh - balance)
        : null,
    paid:
      known(payable) && known(remaining)
        ? Math.max(0, payable - remaining)
        : null,
  };
}
