import {
  isNonDebtContent,
  keepPicksForContent,
  planDebtPicks,
  sumDebtPicks,
  type GarageCaseVoucherDraft,
} from "@/v2/core/cases-garage";
import type { GarageCashflowCaseOption } from "../../api";
import {
  linesOfItem,
  moneyOf,
  type DebtLinesOf,
  type GarageCashflowFormState as State,
} from "./GarageCashflowDrawer.money";
import { patchItem, roomFor, setPicks } from "./GarageCashflowDrawer.picks";
import {
  splitFieldsFromOption,
  SplitPending,
  type GarageCashflowSplitItem,
} from "./GarageCashflowDrawer.splits";

/** Đổi các ô của form. Gõ số tiền thì giữ số đó; đổi Thu/Chi, nội dung thì bỏ khoản không còn hợp. */
export function changeDraft(state: State, next: GarageCaseVoucherDraft): State {
  const current = moneyOf(state).total;
  let result: State = { ...state, draft: next };
  if (next.voucherType !== state.draft.voucherType) {
    return {
      ...result,
      draft: { ...next, amount: state.typed ? next.amount : null },
      items: state.items.map((i) => ({
        ...i,
        amount: null,
        picks: [],
        other: undefined,
        pending: i.caseId ? SplitPending.SUGGEST : undefined,
      })),
    };
  }
  if (next.amount !== current) {
    // Một phiếu DV chưa chọn khoản và đang bằng số tiền phiếu thì đi theo số vừa gõ.
    const [only] = state.items;
    const follows =
      state.items.length === 1 &&
      !only.picks?.length &&
      !only.other &&
      !only.pending &&
      (only.amount === null || only.amount === current);
    result = {
      ...result,
      typed: next.amount != null,
      other: next.amount == null ? null : state.other,
      items:
        follows && next.amount != null && !isPickRow(only)
          ? [{ ...only, amount: next.amount }]
          : state.items,
    };
  } else {
    result.draft = { ...next, amount: state.draft.amount };
  }
  if (next.paymentContent !== state.draft.paymentContent)
    result.items = result.items.map((current) => {
      const item =
        current.other && isNonDebtContent(next)
          ? { ...current, other: undefined }
          : current;
      if (!item.picks?.length) return item;
      const picks = keepPicksForContent(next, item.picks);
      if (picks.length === item.picks.length) return item;
      // Nội dung không trừ nợ: giữ số tiền đang gắn với phiếu, chỉ bỏ cách chia.
      return isNonDebtContent(next)
        ? { ...item, picks: undefined }
        : { ...item, picks, amount: sumDebtPicks(picks) || null };
    });
  return result;
}

/** Dòng đang chờ tick khoản (`picks: []`), không tự nhận số tiền phiếu. */
const isPickRow = (item: GarageCashflowSplitItem) =>
  !!item.picks && item.amount === null;

export function pickCase(
  state: State,
  index: number,
  option: GarageCashflowCaseOption | null,
): State {
  const next = patchItem(state, index, {
    ...splitFieldsFromOption(option, state.draft.voucherType),
    amount: null,
    other: undefined,
    picks: option ? [] : undefined,
    pending: option ? SplitPending.SUGGEST : undefined,
  });
  if (!option || state.items.slice(0, index).some((i) => i.caseId)) return next;
  const { draft } = state;
  return {
    ...next,
    draft: {
      ...draft,
      licensePlate: draft.licensePlate?.trim()
        ? draft.licensePlate
        : (option.licensePlate ?? ""),
      partnerName:
        draft.voucherType === "RECEIPT" && !draft.partnerName.trim()
          ? (option.customerName ?? "")
          : draft.partnerName,
    },
  };
}

/** Làm nốt việc chờ của các dòng đã tải xong khoản nợ; không có gì đổi thì trả lại đúng `state`. */
export function settlePending(state: State, linesOf: DebtLinesOf): State {
  let next = state;
  state.items.forEach((item, index) => {
    if (!item.pending || !item.caseId || linesOf(item.caseId).loading) return;
    const lines = linesOfItem(next, item, linesOf);
    if (item.pending === SplitPending.PLAN && lines.length && item.amount) {
      const picks = planDebtPicks(next.draft, lines, item.amount);
      next = setPicks(next, index, picks, linesOf);
    } else if (item.pending === SplitPending.SUGGEST && !lines.length) {
      next = patchItem(next, index, {
        amount: roomFor(next, index) || null,
        picks: undefined,
        pending: undefined,
      });
    } else {
      next = patchItem(next, index, {
        pending: undefined,
        picks: lines.length ? (item.picks ?? []) : undefined,
      });
    }
  });
  return next;
}
