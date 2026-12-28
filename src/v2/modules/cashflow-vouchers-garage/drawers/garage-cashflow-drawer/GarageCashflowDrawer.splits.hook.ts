import * as React from "react";
import {
  sumCaseOthers,
  sumCaseSplits,
  type GarageVoucherCaseOther,
  type GarageVoucherDebtLine,
} from "@/v2/core/cases-garage";
import {
  useGarageCashflowDebtLinesQueries,
  type GarageCashflowCaseOption,
} from "../../api";
import { pickCase, settlePending } from "./GarageCashflowDrawer.changes";
import {
  linesOfItem,
  moneyOf,
  picksOfItem,
  type GarageCashflowFormState,
} from "./GarageCashflowDrawer.money";
import {
  allowsCaseOther,
  changeManualAmount,
  changeOther,
  changePickAmount,
  patchItem,
  toggleCaseOther,
  togglePick,
} from "./GarageCashflowDrawer.picks";
import type { GarageCashflowSplitItem } from "./GarageCashflowDrawer.splits";

type State = GarageCashflowFormState;
const NO_LINES = { lines: [], loading: false, error: false, retry: () => {} };

let nextKey = 0;
const newKey = () => `split-${Date.now()}-${nextKey++}`;

/**
 * Các phiếu DV của phiếu thu chi: tải khoản nợ, chọn khoản, ô Khác. Phiếu lập từ dòng sao kê
 * (`debtLines` false) chỉ chia số tiền theo phiếu DV, hệ thống tự trừ vào khoản nợ.
 */
export function useGarageCashflowSplits(
  state: State,
  setState: React.Dispatch<React.SetStateAction<State>>,
  /** Việc máy tự làm sau khi tải khoản nợ: dời cả mốc "chưa sửa" khi người dùng chưa đụng vào form. */
  onSettle: (settle: (state: State) => State) => void,
  voucherId: string | undefined,
  debtLines: boolean,
) {
  const { items } = state;
  const queries = useGarageCashflowDebtLinesQueries(
    items.map((i) => i.caseId).filter((id): id is string => !!id),
    voucherId,
    debtLines,
  );
  const linesOf = (caseId: string) =>
    (debtLines && queries.get(caseId)) || NO_LINES;

  const ready = items.some(
    (i) => i.pending && i.caseId && !linesOf(i.caseId).loading,
  );
  const latest = React.useRef(linesOf);
  React.useLayoutEffect(() => {
    latest.current = linesOf;
  });
  React.useEffect(() => {
    if (ready) onSettle((s) => settlePending(s, latest.current));
  }, [ready, onSettle]);

  const run = (change: (s: State) => State) => setState(change);
  const money = moneyOf(state);

  return {
    items,
    linesOf,
    ...money,
    caseOther: sumCaseOthers(items),
    allowsCaseOther: allowsCaseOther(state),
    /** Lưu lỗi: tải lại số còn nợ, người khác có thể vừa thu chi khoản đó. */
    reload: () => items.forEach((i) => i.caseId && linesOf(i.caseId).retry()),
    otherNote: state.otherNote,
    typed: state.typed,
    /** Phiếu DV đầu (phiếu chính của phiếu thu chi). */
    first: items.find((i) => i.caseId) ?? null,
    linesOfItem: (item: GarageCashflowSplitItem) =>
      linesOfItem(state, item, linesOf),
    picksOfItem: (item: GarageCashflowSplitItem) =>
      picksOfItem(state, item, linesOf),
    allPicks: items.flatMap((i) => picksOfItem(state, i, linesOf)),
    setItems: (next: GarageCashflowSplitItem[]) =>
      run((s) => ({ ...s, items: next })),
    add: () =>
      run((s) => ({
        ...s,
        items: [...s.items, { key: newKey(), caseId: null, amount: null }],
      })),
    remove: (index: number) =>
      run((s) => ({ ...s, items: s.items.filter((_, i) => i !== index) })),
    pick: (index: number, option: GarageCashflowCaseOption | null) =>
      run((s) => {
        const next = pickCase(s, index, option);
        if (debtLines) return next;
        // Không chọn khoản: gợi ý số tiền theo phần chưa chia và số còn nợ của phiếu DV.
        const others = sumCaseSplits(s.items.filter((_, i) => i !== index));
        const rest = Math.max(0, (s.draft.amount ?? 0) - others);
        const item = next.items[index];
        const amount =
          s.items[index].amount ??
          (option ? Math.min(rest, item.balance ?? rest) : null);
        return {
          ...next,
          items: next.items.map((it, i) =>
            i === index
              ? { ...it, amount, picks: undefined, pending: undefined }
              : it,
          ),
        };
      }),
    toggle: (index: number, line: GarageVoucherDebtLine) =>
      run((s) => togglePick(s, index, line, linesOf)),
    changeAmount: (
      index: number,
      line: GarageVoucherDebtLine,
      amount: number | null,
    ) => run((s) => changePickAmount(s, index, line, amount, linesOf)),
    changeManual: (index: number, amount: number | null) =>
      run((s) => changeManualAmount(s, index, amount)),
    toggleOther: (index: number) => run((s) => toggleCaseOther(s, index)),
    changeCaseOther: (index: number, other: GarageVoucherCaseOther) =>
      run((s) => patchItem(s, index, { other })),
    changeOther: (amount: number | null) => run((s) => changeOther(s, amount)),
    changeOtherNote: (otherNote: string) => run((s) => ({ ...s, otherNote })),
  };
}

export type GarageCashflowSplitsController = ReturnType<
  typeof useGarageCashflowSplits
>;
