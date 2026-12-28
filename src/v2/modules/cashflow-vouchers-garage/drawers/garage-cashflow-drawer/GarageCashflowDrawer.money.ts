import {
  isDebtPickBlocked,
  selectableDebtLines,
  shownDebtPicks,
  sumCaseSplits,
  validateCaseSplits,
  type GarageCaseVoucherDraft,
  type GarageVoucherCaseSplitError,
  type GarageVoucherDebtLine,
  type GarageVoucherDebtPick,
} from "@/v2/core/cases-garage";
import {
  filledSplits,
  type GarageCashflowSplitItem,
} from "./GarageCashflowDrawer.splits";

/**
 * Tiền của phiếu đang soạn (hàm thuần). Số tiền phiếu có hai chế độ: đã gõ (`typed`) thì giữ nguyên và
 * phần dư là ô Khác; chưa gõ thì bằng tổng các phiếu dịch vụ cộng ô Khác.
 */
export interface GarageCashflowFormState {
  /** `draft.amount` chỉ là số đã gõ; số tiền thật đọc ở `moneyOf`. */
  draft: GarageCaseVoucherDraft;
  items: GarageCashflowSplitItem[];
  typed: boolean;
  /** Ô Khác khi số tiền phiếu tự cộng. */
  other: number | null;
  otherNote: string;
}

type State = GarageCashflowFormState;
export type DebtLinesOf = (caseId: string) => {
  lines: GarageVoucherDebtLine[];
  loading: boolean;
};

export function moneyOf(state: State) {
  const allocated = sumCaseSplits(state.items);
  if (state.typed) {
    const total = state.draft.amount;
    return {
      total,
      allocated,
      other: Math.max(0, Math.round(total ?? 0) - allocated),
    };
  }
  const other = state.other ?? 0;
  return { total: allocated + other || null, allocated, other };
}

export const linesOfItem = (
  state: State,
  item: GarageCashflowSplitItem,
  linesOf: DebtLinesOf,
) =>
  item.caseId
    ? selectableDebtLines(state.draft, linesOf(item.caseId).lines)
    : [];

export const picksOfItem = (
  state: State,
  item: GarageCashflowSplitItem,
  linesOf: DebtLinesOf,
): GarageVoucherDebtPick[] => {
  const lines = linesOfItem(state, item, linesOf);
  return lines.length ? shownDebtPicks(item, state.draft, lines) : [];
};

/** Lỗi đầu tiên của phần phiếu dịch vụ khi bấm lưu. */
export function splitErrorOf(
  state: State,
  linesOf: DebtLinesOf,
  options: { requireReason: boolean; checkBalance: boolean },
): GarageVoucherCaseSplitError | null {
  const filled = filledSplits(state.items);
  const { total, other } = moneyOf(state);
  if (filled.some((i) => i.pending)) return "LINES_LOADING";
  if (
    filled.some(
      (i) =>
        !i.amount &&
        !i.other &&
        linesOfItem(state, i, linesOf).length > 0 &&
        !picksOfItem(state, i, linesOf).length,
    )
  )
    return "NO_LINE";
  if (filled.some((i) => i.picks?.some((p) => !((p.amount ?? 0) > 0))))
    return "INVALID_AMOUNT";
  const [basic] = validateCaseSplits(total, filled);
  if (basic) return basic;
  if (
    options.checkBalance &&
    filled.some((i) =>
      i.picks?.some((p) =>
        isDebtPickBlocked(p, linesOfItem(state, i, linesOf)),
      ),
    )
  )
    return "LINE_OVER";
  return options.requireReason &&
    filled.length > 0 &&
    other > 0 &&
    !state.otherNote.trim()
    ? "OTHER_REASON"
    : null;
}
