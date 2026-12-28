import {
  debtPickKey,
  draftAfterDebtPicks,
  sumCaseSplits,
  isNonDebtContent,
  sumDebtPicks,
  type GarageCaseVoucherDraft,
  type GarageVoucherDebtLine,
  type GarageVoucherDebtPick,
} from "@/v2/core/cases-garage";
import {
  linesOfItem,
  picksOfItem,
  type DebtLinesOf,
  type GarageCashflowFormState as State,
} from "./GarageCashflowDrawer.money";
import type { GarageCashflowSplitItem } from "./GarageCashflowDrawer.splits";

/** Phần tiền phiếu còn lại cho khoản nợ của dòng `index` (đã trừ phần Khác của nó); chưa gõ số tiền thì không giới hạn. */
export const roomFor = (state: State, index: number): number | null =>
  state.typed
    ? Math.max(
        0,
        Math.round(state.draft.amount ?? 0) -
          sumCaseSplits(
            state.items.map((it, i) =>
              i === index ? { ...it, amount: 0 } : it,
            ),
          ),
      )
    : null;

export const patchItem = (
  state: State,
  index: number,
  patch: Partial<GarageCashflowSplitItem>,
): State => ({
  ...state,
  items: state.items.map((item, i) =>
    i === index ? { ...item, ...patch } : item,
  ),
});

/** Đối tượng đi theo khoản đã chọn khi ô còn trống hoặc đang là tên điền sẵn của bên kia. */
function partnerAfterPicks(
  before: GarageCaseVoucherDraft,
  next: GarageCaseVoucherDraft,
  item: GarageCashflowSplitItem,
  picks: GarageVoucherDebtPick[],
  lines: GarageVoucherDebtLine[],
): GarageCaseVoucherDraft {
  if (picks.length !== 1) return next;
  const lineName = (partyType: string) =>
    lines.find((l) => l.partyType === partyType)?.partyName ?? "";
  const picked =
    lines.find((l) => debtPickKey(l) === debtPickKey(picks[0]))?.partyName ??
    "";
  const customer = item.customerName ?? lineName("CUSTOMER");
  const name = picks[0].partyType === "CUSTOMER" ? customer || picked : picked;
  const current = before.partnerName.trim();
  const prefilled =
    next.voucherType === "RECEIPT" &&
    next.payerType !== before.payerType &&
    [customer, lineName("INSURER")].includes(current);
  return name && (!current || prefilled)
    ? { ...next, partnerName: name }
    : next;
}

/** Ghi các khoản đã chọn của một phiếu dịch vụ, kéo theo bên trả, nội dung và đối tượng. */
export function setPicks(
  state: State,
  index: number,
  picks: GarageVoucherDebtPick[],
  linesOf: DebtLinesOf,
): State {
  const item = state.items[index];
  const next = patchItem(state, index, {
    picks,
    amount: picks.some((p) => p.amount != null) ? sumDebtPicks(picks) : null,
    pending: undefined,
  });
  const all = next.items.flatMap((i) => picksOfItem(next, i, linesOf));
  const draft = draftAfterDebtPicks(state.draft, all);
  return {
    ...next,
    draft: partnerAfterPicks(
      state.draft,
      draft,
      item,
      all,
      linesOfItem(state, item, linesOf),
    ),
  };
}

/** Tick hoặc bỏ tick một khoản: điền số còn nợ, không quá phần tiền còn lại của phiếu; hết nợ thì để trống. */
export function togglePick(
  state: State,
  index: number,
  line: GarageVoucherDebtLine,
  linesOf: DebtLinesOf,
): State {
  const picks = picksOfItem(state, state.items[index], linesOf);
  const key = debtPickKey(line);
  const rest = picks.filter((p) => debtPickKey(p) !== key);
  if (rest.length < picks.length) return setPicks(state, index, rest, linesOf);
  const room = roomFor(state, index);
  const owed = Math.max(0, line.balance);
  const amount =
    room === null
      ? owed
      : Math.min(owed, Math.max(0, room - sumDebtPicks(rest)));
  return setPicks(
    state,
    index,
    [
      ...rest,
      {
        partyType: line.partyType,
        partyKey: line.partyKey,
        amount: amount || null,
      },
    ],
    linesOf,
  );
}

export function changePickAmount(
  state: State,
  index: number,
  line: GarageVoucherDebtLine,
  amount: number | null,
  linesOf: DebtLinesOf,
): State {
  const key = debtPickKey(line);
  return setPicks(
    state,
    index,
    picksOfItem(state, state.items[index], linesOf).map((p) =>
      debtPickKey(p) === key ? { ...p, amount } : p,
    ),
    linesOf,
  );
}

/** Nhập một số cho cả phiếu dịch vụ (không có khoản để chọn). */
export const changeManualAmount = (
  state: State,
  index: number,
  amount: number | null,
): State =>
  patchItem(state, index, { amount, picks: undefined, pending: undefined });

/** Phiếu dịch vụ được ghi phần Khác: nội dung không trừ nợ đã là một số tiền ngoài công nợ. */
export const allowsCaseOther = (state: State) => !isNonDebtContent(state.draft);

/** Tick hoặc bỏ tick "Khác của phiếu này": đã gõ số tiền phiếu thì điền phần còn lại. */
export function toggleCaseOther(state: State, index: number): State {
  const item = state.items[index];
  if (item.other) return patchItem(state, index, { other: undefined });
  const room = roomFor(state, index);
  const rest = room === null ? 0 : Math.max(0, room - (item.amount ?? 0));
  return patchItem(state, index, { other: { amount: rest || null, note: "" } });
}

/** Sửa ô Khác chung: số tiền phiếu chuyển sang tự cộng. */
export const changeOther = (state: State, other: number | null): State => ({
  ...state,
  typed: false,
  other,
});
