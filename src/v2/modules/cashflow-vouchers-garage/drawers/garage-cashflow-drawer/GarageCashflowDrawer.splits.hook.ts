import * as React from "react";
import {
  suggestCaseSplitAmount,
  validateCaseSplits,
  type GarageVoucherCaseSplitItem,
  type GarageVoucherType,
} from "@/v2/core/cases-garage";
import type {
  GarageCashflowCaseOption,
  GarageCashflowCaseSplitInput,
  GarageCashflowRow,
} from "../../api";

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
): GarageVoucherCaseSplitItem[] {
  if (!record) return [];
  if (record.caseSplits?.length)
    return record.caseSplits.map((s) => ({
      key: s.id,
      caseId: s.caseId,
      caseCode: s.caseCode,
      licensePlate: s.licensePlate,
      amount: s.amount,
      revenue: s.revenue,
      balance: balanceOf(record, s),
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

/** Phiếu DV chọn sẵn khi mở phiếu mới (số tiền điền sẵn, không đi theo số tiền phiếu sau đó). */
export interface GarageCashflowSplitPreset {
  option: GarageCashflowCaseOption;
  amount: number | null;
}

/** Bỏ dòng trống hẳn (chưa chọn phiếu DV, chưa nhập tiền). */
const filledOf = (items: GarageVoucherCaseSplitItem[]) =>
  items.filter((i) => i.caseId || i.amount != null);

const signature = (items: GarageVoucherCaseSplitItem[]) =>
  JSON.stringify(filledOf(items).map((i) => [i.caseId, i.amount]));

/** Danh sách phiếu DV phiếu cấn trừ: chọn, sửa số tiền, theo số tiền phiếu khi chỉ có một dòng, kiểm lỗi, dựng body. */
export function useGarageCashflowCaseSplits(
  record: GarageCashflowRow | undefined,
  editing: boolean,
  caseCode: string | null,
  amount: number | null,
  voucherType: GarageVoucherType,
  preset?: GarageCashflowSplitPreset | null,
) {
  const initial = React.useCallback(() => {
    if (editing) return caseSplitItemsFromRecord(record, caseCode);
    // Tạo mới từ màn khác: phiếu DV đã chọn sẵn thành dòng đầu, số tiền lấy từ preset.
    if (!preset) return [];
    const option = preset.option;
    return [
      {
        key: option.id,
        caseId: option.id,
        caseCode: option.caseCode,
        licensePlate: option.licensePlate,
        amount: preset.amount,
        revenue: option.revenue ?? null,
        balance: option.receivableBalance ?? null,
        cost: option.cost ?? null,
        payableAmount: option.payableAmount ?? null,
        remainingPayable: option.remainingPayable ?? null,
        customerReceivable: option.customerReceivable ?? null,
        insurerReceivable: option.insurerReceivable ?? null,
      },
    ];
  }, [caseCode, editing, preset, record]);
  const [items, setItems] = React.useState(initial);
  React.useEffect(() => setItems(initial()), [initial]);

  // Một dòng duy nhất đang bằng số tiền phiếu (hoặc trống) thì đi theo số tiền phiếu.
  const lastAmount = React.useRef(amount);
  React.useEffect(() => {
    const prev = lastAmount.current;
    lastAmount.current = amount;
    if (prev === amount) return;
    setItems((cur) =>
      cur.length === 1 && (cur[0].amount == null || cur[0].amount === prev)
        ? [{ ...cur[0], amount }]
        : cur,
    );
  }, [amount]);

  const pick = (index: number, option: GarageCashflowCaseOption | null) =>
    setItems((cur) =>
      cur.map((item, i) => {
        if (i !== index) return item;
        const balance =
          voucherType === "RECEIPT"
            ? (option?.receivableBalance ?? null)
            : null;
        const others = cur.filter((_, j) => j !== index);
        return {
          ...item,
          caseId: option?.id ?? null,
          caseCode: option?.caseCode ?? null,
          licensePlate: option?.licensePlate ?? null,
          revenue: option?.revenue ?? null,
          balance,
          cost: option?.cost ?? null,
          payableAmount: option?.payableAmount ?? null,
          remainingPayable: option?.remainingPayable ?? null,
          customerReceivable: option?.customerReceivable ?? null,
          insurerReceivable: option?.insurerReceivable ?? null,
          amount:
            item.amount ??
            (option ? suggestCaseSplitAmount(amount, others, balance) : null),
        };
      }),
    );

  const filled = filledOf(items);
  const errors = validateCaseSplits(amount, filled);

  return {
    items,
    setItems,
    pick,
    /** Phiếu DV đầu (phiếu chính của phiếu thu chi). */
    first: filled.find((i) => i.caseId) ?? null,
    errors,
    dirty: signature(items) !== signature(initial()),
    payload: (): GarageCashflowCaseSplitInput[] =>
      filled.map((i) => ({ caseId: i.caseId ?? "", amount: i.amount ?? 0 })),
  };
}

export type GarageCashflowCaseSplitsController = ReturnType<
  typeof useGarageCashflowCaseSplits
>;
