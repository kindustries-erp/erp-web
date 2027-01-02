import type { PayrollLine } from "./payroll.types";
import type {
  PaymentLine,
  PayMatchItem,
  PayrollSlip,
  PayVoucher,
  SlipStatus,
} from "./settlement.types";

export const SLIP_VARIANT: Record<
  SlipStatus,
  "success" | "warning" | "destructive"
> = { SENT: "warning", CONFIRMED: "success", DISPUTED: "destructive" };

/** `YYYY-MM-DD` hoặc mốc ISO thành `DD/MM/YYYY`. */
export const viDate = (value: string): string =>
  value.length === 10
    ? value.split("-").reverse().join("/")
    : new Date(value).toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });

/** Số phiếu sẽ gửi khi bấm gửi chung: chưa gửi, hoặc số đã đổi mà không đang khiếu nại. */
export function slipsToSend(
  lines: PayrollLine[],
  slips: PayrollSlip[],
): number {
  const byId = new Map(slips.map((s) => [s.employeeId, s]));
  return lines.filter(({ employeeId }) => {
    const slip = byId.get(employeeId);
    return !slip || (slip.stale && slip.status !== "DISPUTED");
  }).length;
}

export const voucherLeft = (voucher: PayVoucher): number =>
  voucher.amount - voucher.matched;

/** Số tiền đang nhập cho từng người; không có khóa là không chọn. */
export type MatchDraft = Record<string, number | null>;

export const draftOfItems = (items: PayMatchItem[] = []): MatchDraft =>
  Object.fromEntries(items.map((i) => [i.lineId, i.amount]));

export const draftTotal = (draft: MatchDraft): number =>
  Object.values(draft).reduce<number>((sum, n) => sum + (n ?? 0), 0);

/** Chọn thêm một người: mặc định phần còn thiếu, không quá số tiền phiếu chi còn lại. */
export const addToDraft = (
  draft: MatchDraft,
  line: PaymentLine,
  left: number,
): MatchDraft => ({
  ...draft,
  [line.lineId]: Math.max(
    0,
    Math.min(line.remaining, left - draftTotal(draft)),
  ),
});

export const removeFromDraft = (
  draft: MatchDraft,
  lineId: string,
): MatchDraft =>
  Object.fromEntries(Object.entries(draft).filter(([id]) => id !== lineId));

export type MatchError = "empty" | "overVoucher" | "overLine";

export function matchError(
  draft: MatchDraft,
  lines: PaymentLine[],
  left: number,
): MatchError | null {
  const amounts = Object.values(draft);
  if (!amounts.length || amounts.some((n) => !n || n <= 0)) return "empty";
  if (draftTotal(draft) > left) return "overVoucher";
  return lines.some((l) => (draft[l.lineId] ?? 0) > l.remaining)
    ? "overLine"
    : null;
}
