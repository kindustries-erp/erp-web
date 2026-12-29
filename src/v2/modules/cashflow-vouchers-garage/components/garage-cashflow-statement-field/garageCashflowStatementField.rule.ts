import type {
  GarageCaseVoucherDraft,
  GarageVoucherCaseSplitItem,
} from "@/v2/core/cases-garage";
import type {
  GarageStatementDraftVoucher,
  GarageStatementLine,
} from "../../api";

/** Hình thức tiền đi qua tài khoản, có thể tìm thấy trên sao kê. */
const BANK_METHODS: readonly string[] = [
  "Chuyển khoản",
  "Chuyển khoản khác",
  "Thẻ tín dụng",
];

/** Có nên hỏi dòng sao kê: tiền qua tài khoản, hoặc phiếu dịch vụ có hóa đơn. Phiếu dự kiến thì chưa có tiền. */
export const asksForStatement = (
  draft: GarageCaseVoucherDraft,
  items: GarageVoucherCaseSplitItem[],
): boolean =>
  !draft.expected &&
  (BANK_METHODS.includes(draft.paymentMethod) ||
    items.some((i) => i.caseId && i.hasInvoice));

/** Tham số tìm dòng khớp cho phiếu đang soạn. */
export const draftVoucherRef = (
  draft: GarageCaseVoucherDraft,
  items: GarageVoucherCaseSplitItem[],
  voucherId?: string,
): GarageStatementDraftVoucher => ({
  voucherType: draft.voucherType,
  amount: draft.amount && draft.amount > 0 ? draft.amount : undefined,
  transDate: draft.transDate || undefined,
  paymentMethod: draft.paymentMethod || undefined,
  licensePlate:
    items.find((i) => i.licensePlate)?.licensePlate?.trim() ||
    draft.licensePlate?.trim() ||
    undefined,
  voucherId,
});

/** Phiếu lớn hơn phần tiền chưa gắn của dòng. */
export const isOverStatementLine = (
  amount: number | null,
  line: GarageStatementLine | null,
): boolean =>
  !!line && Math.round(amount ?? 0) > Math.round(line.remainingAmount);

/** Nháp sau khi chọn dòng: chưa có số tiền thì lấy phần chưa gắn và ngày của dòng, có rồi thì giữ. */
export const draftFromStatementLine = (
  draft: GarageCaseVoucherDraft,
  line: GarageStatementLine,
): GarageCaseVoucherDraft =>
  draft.amount
    ? draft
    : {
        ...draft,
        amount: line.remainingAmount,
        transDate: line.transDate?.slice(0, 10) ?? draft.transDate,
      };
