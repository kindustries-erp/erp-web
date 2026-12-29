import {
  debtPickExcess,
  type GarageCaseVoucherDraft,
  type GarageVoucherCaseSplitItem,
  type GarageVoucherDebtLine,
} from "@/v2/core/cases-garage";
import type {
  GarageCashflowCaseOption,
  GarageCashflowCaseSplitInput,
  GarageCashflowRow,
} from "../../api";
import type { GarageCashflowSplitPreset } from "./GarageCashflowDrawer.type";

/** Việc còn phải làm khi tải xong khoản nợ của phiếu DV vừa thêm vào. */
export enum SplitPending {
  /** Phiếu DV điền sẵn từ màn khác: tick sẵn các khoản theo số tiền điền sẵn. */
  PLAN = "plan",
  /** Người dùng vừa chọn: không có khoản nào để tick thì gợi ý phần tiền còn lại. */
  SUGGEST = "suggest",
}

export interface GarageCashflowSplitItem extends GarageVoucherCaseSplitItem {
  pending?: SplitPending;
}

/** Còn nợ để so cảnh báo: phiếu đã PAID thì cộng lại phần chính phiếu này đã trừ. */
const balanceOf = (
  record: GarageCashflowRow,
  split: NonNullable<GarageCashflowRow["caseSplits"]>[number],
) => {
  const balance =
    record.voucherType === "PAYMENT"
      ? split.payableBalance
      : split.receivableBalance;
  if (balance == null) return null;
  return record.status === "PAID" ? balance + split.amount : balance;
};

/** Dòng chia ban đầu của phiếu đang sửa; phiếu cũ không chia thì một dòng = cả phiếu vào `caseId`. */
export function caseSplitItemsFromRecord(
  record: GarageCashflowRow | undefined,
  caseCode: string | null,
): GarageCashflowSplitItem[] {
  if (!record) return [];
  if (record.caseSplits?.length)
    return record.caseSplits.map((s) => ({
      key: s.id,
      caseId: s.caseId,
      caseCode: s.caseCode,
      licensePlate: s.licensePlate,
      // Phiếu dịch vụ chỉ có phần Khác thì phần trừ nợ là 0.
      amount: s.amount || null,
      other: s.otherAmount
        ? { amount: s.otherAmount, note: s.otherNote ?? "" }
        : undefined,
      revenue: s.revenue,
      balance: balanceOf(record, s),
      hasInvoice: s.hasInvoice,
      picks: s.debtLines?.length
        ? s.debtLines.map((l) => ({ ...l, partyKey: l.partyKey ?? "" }))
        : undefined,
    }));
  if (!record.caseId) return [];
  return [
    {
      key: record.caseId,
      caseId: record.caseId,
      caseCode: caseCode ?? record.licensePlate ?? record.caseId,
      licensePlate: record.licensePlate,
      amount: record.amount,
    },
  ];
}

/** Số liệu phiếu DV chép vào dòng chia. Phiếu chi không có còn phải thu. */
export const splitFieldsFromOption = (
  option: GarageCashflowCaseOption | null,
  voucherType: GarageCaseVoucherDraft["voucherType"],
): Omit<GarageCashflowSplitItem, "key" | "amount"> => ({
  caseId: option?.id ?? null,
  caseCode: option?.caseCode ?? null,
  caseStatus: option?.status ?? null,
  caseStatusName: option?.statusName ?? null,
  licensePlate: option?.licensePlate ?? null,
  customerName: option?.customerName ?? null,
  hasInvoice: option?.hasInvoice,
  revenue: option?.revenue ?? null,
  balance:
    voucherType === "RECEIPT" ? (option?.receivableBalance ?? null) : null,
  cost: option?.cost ?? null,
  payableAmount: option?.payableAmount ?? null,
  remainingPayable: option?.remainingPayable ?? null,
  customerReceivable: option?.customerReceivable ?? null,
  insurerReceivable: option?.insurerReceivable ?? null,
});

/** Tạo mới từ màn khác: mỗi phiếu DV chọn sẵn thành một dòng, số tiền lấy từ preset. */
export const caseSplitItemsFromPresets = (
  presets: readonly GarageCashflowSplitPreset[] | null,
  voucherType: GarageCaseVoucherDraft["voucherType"],
  pending: SplitPending | undefined,
): GarageCashflowSplitItem[] =>
  (presets ?? []).map(({ option, amount }) => ({
    ...splitFieldsFromOption(option, voucherType),
    key: option.id,
    amount,
    pending,
  }));

/** Bỏ dòng trống hẳn (chưa chọn phiếu DV, chưa nhập tiền). */
export const filledSplits = (items: GarageCashflowSplitItem[]) =>
  items.filter((i) => i.caseId || i.amount != null || i.other);

export const splitsSignature = (items: GarageCashflowSplitItem[]) =>
  JSON.stringify(
    filledSplits(items).map((i) => [
      i.caseId,
      i.amount,
      i.picks ?? null,
      i.other ?? null,
    ]),
  );

/** `linesOf` là khoản nợ đang hiện: khoản vượt số còn nợ đã báo dư trên form nên gửi kèm `acceptOver`. */
export const splitsPayload = (
  items: GarageCashflowSplitItem[],
  linesOf: (item: GarageCashflowSplitItem) => GarageVoucherDebtLine[],
): GarageCashflowCaseSplitInput[] =>
  filledSplits(items).map((i) => ({
    caseId: i.caseId ?? "",
    amount: i.amount ?? 0,
    ...(i.picks?.length
      ? {
          debtLines: i.picks.map((p) => ({
            ...p,
            amount: p.amount ?? 0,
            ...(debtPickExcess(p, linesOf(i)) > 0 ? { acceptOver: true } : {}),
          })),
        }
      : {}),
    ...(i.other?.amount
      ? { otherAmount: i.other.amount, otherNote: i.other.note.trim() }
      : {}),
  }));
