/** Chuỗi tiền hợp lệ: có thể âm, tối đa 16 chữ số nguyên và 2 số lẻ (cùng regex DTO API). */
export const OPEX_MONEY_PATTERN = /^-?\d{1,16}(\.\d{1,2})?$/;

export enum OpexAmountError {
  INVALID = "invalid",
  OJ_EXCEEDS = "ojExceeds",
}

/** OJ cùng dấu và |OJ| ≤ |số tiền|; số âm hợp lệ (điều chỉnh giảm). Trả mã lỗi hoặc `null`. */
export function validateOpexAmounts(
  amount: string,
  ojAmount: string,
): OpexAmountError | null {
  const a = amount.trim();
  const o = ojAmount.trim() || "0";
  if (!OPEX_MONEY_PATTERN.test(a) || !OPEX_MONEY_PATTERN.test(o))
    return OpexAmountError.INVALID;
  const av = Number(a);
  const ov = Number(o);
  if (ov === 0) return null;
  if (Math.sign(ov) !== Math.sign(av) || Math.abs(ov) > Math.abs(av))
    return OpexAmountError.OJ_EXCEEDS;
  return null;
}
