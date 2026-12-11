/**
 * SĐT Việt Nam dạng Zalo OA nhận được: `84` + 9 số thuê bao (không `+`, không `0` đầu).
 * Ô nhập chỉ giữ 9 số thuê bao; tiền tố `+84` hiển thị cố định.
 */
export const V2_PHONE_LOCAL_LENGTH = 9;
export const V2_PHONE_PREFIX = "+84";

/**
 * Số thuê bao (tối đa 9 số) từ chuỗi người dùng gõ hoặc dán:
 * bỏ ký tự không phải số, bỏ `+84`/`84` (khi dán đủ số) hoặc `0` ở đầu.
 */
export function toV2PhoneLocal(raw: string | null | undefined): string {
  const text = (raw ?? "").trim();
  let digits = text.replace(/\D/g, "");
  if (
    text.startsWith("+84") ||
    (digits.startsWith("84") && digits.length >= 11)
  ) {
    digits = digits.slice(2);
  }
  digits = digits.replace(/^0+/, "");
  return digits.slice(0, V2_PHONE_LOCAL_LENGTH);
}

export const isV2PhoneComplete = (local: string) => /^\d{9}$/.test(local);

/** `84xxxxxxxxx` để gửi API; chưa đủ 9 số thì `null`. */
export function toV2ZaloPhone(local: string): string | null {
  return isV2PhoneComplete(local) ? `84${local}` : null;
}

/** Hiển thị `+84 912 345 678`; chuỗi không đúng dạng thì trả nguyên văn. */
export function formatV2Phone(stored: string | null | undefined): string {
  if (!stored) return "";
  const local = toV2PhoneLocal(stored);
  if (!isV2PhoneComplete(local)) return stored;
  return `${V2_PHONE_PREFIX} ${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
}
