import * as React from "react";
import {
  garageVoucherDraftFromRecord,
  hasGarageVoucherErrors,
  toGarageVoucherPayload,
  toGarageVoucherUpdatePayload,
  validateCaseContentRequirement,
  validateGarageVoucherDraft,
  type GarageCaseVoucherContext,
  type GarageCaseVoucherDraft,
  type GarageCaseVoucherErrors,
} from "@/v2/core/cases-garage";
import type {
  GarageCashflowCreatePayload,
  GarageCashflowRow,
  GarageCashflowUpdatePayload,
} from "../../api";
import {
  createGarageCashflowDraft,
  presetCaseSplit,
} from "./GarageCashflowDrawer.createDraft";
import { useGarageCashflowQr } from "./GarageCashflowDrawer.qr.hook";
import { validateStatementReceipt } from "./GarageCashflowDrawer.statement";
import type { GarageCashflowDrawerPreset } from "./GarageCashflowDrawer.type";
import { changeDraft } from "./GarageCashflowDrawer.changes";
import {
  moneyOf,
  splitErrorOf,
  type GarageCashflowFormState,
} from "./GarageCashflowDrawer.money";
import {
  caseSplitItemsFromPresets,
  caseSplitItemsFromRecord,
  splitsPayload,
  splitsSignature,
  SplitPending,
} from "./GarageCashflowDrawer.splits";
import { useGarageCashflowSplits } from "./GarageCashflowDrawer.splits.hook";

type State = GarageCashflowFormState;

/** Đã sửa: so nháp, các phiếu DV và ô Khác; dòng trống không tính. */
const stateSignature = (s: State) =>
  JSON.stringify([
    { ...s.draft, amount: moneyOf(s).total },
    splitsSignature(s.items),
    s.otherNote.trim(),
  ]);

/** Form phiếu: nháp, các phiếu DV và khoản nợ (phiếu DV đầu điền biển số, đối tượng), kiểm lỗi, dựng body tạo / sửa. */
export function useGarageCashflowForm(
  record: GarageCashflowRow | undefined,
  editing: boolean,
  caseCode: string | null,
  initialType: GarageCaseVoucherDraft["voucherType"] = "RECEIPT",
  initialExpected = false,
  preset?: GarageCashflowDrawerPreset,
) {
  const fromStatement = !!preset?.statement;
  const initial = React.useCallback((): State => {
    if (editing && record)
      return {
        draft: garageVoucherDraftFromRecord(record),
        items: caseSplitItemsFromRecord(record, caseCode),
        typed: true,
        other: null,
        otherNote: record.otherNote ?? "",
      };
    const cases = presetCaseSplit(preset);
    return {
      draft: createGarageCashflowDraft(initialType, initialExpected, preset),
      items: caseSplitItemsFromPresets(
        cases,
        initialType,
        fromStatement ? undefined : SplitPending.PLAN,
      ),
      // Phiếu DV điền sẵn: số tiền phiếu tự cộng từ các khoản được tick sẵn.
      typed: fromStatement || (!cases && preset?.amount != null),
      other: null,
      otherNote: "",
    };
  }, [
    caseCode,
    editing,
    fromStatement,
    initialExpected,
    initialType,
    preset,
    record,
  ]);
  const [{ state, base }, setForm] = React.useState(() => {
    const first = initial();
    return { state: first, base: first };
  });
  const setState = React.useCallback(
    (next: React.SetStateAction<State>) =>
      setForm((f) => ({
        ...f,
        state: typeof next === "function" ? next(f.state) : next,
      })),
    [],
  );
  const settle = React.useCallback(
    (change: (s: State) => State) =>
      setForm((f) => {
        const next = change(f.state);
        const clean = stateSignature(f.state) === stateSignature(f.base);
        return { state: next, base: clean ? next : f.base };
      }),
    [],
  );
  const splits = useGarageCashflowSplits(
    state,
    setState,
    settle,
    editing ? record?.id : undefined,
    !fromStatement,
  );
  const draft = React.useMemo(
    () => ({ ...state.draft, amount: splits.total }),
    [state.draft, splits.total],
  );
  const [splitError, setSplitError] = React.useState<string | null>(null);
  const [errors, setErrors] = React.useState<GarageCaseVoucherErrors>({});
  const { qr, setQr, changeQr, resetQr, qrDirty } = useGarageCashflowQr(
    editing ? record : undefined,
  );

  React.useEffect(() => {
    const first = initial();
    setForm({ state: first, base: first });
    setErrors({});
    setSplitError(null);
    resetQr();
  }, [initial, resetQr]);

  const splitsDirty =
    splitsSignature(state.items) !== splitsSignature(base.items);
  const moneyDirty = splitsDirty || splits.total !== moneyOf(base).total;
  const dirty = stateSignature(state) !== stateSignature(base) || qrDirty;

  const context: GarageCaseVoucherContext = {
    caseCode: splits.first?.caseCode ?? "",
    licensePlate: splits.first?.licensePlate,
  };

  // Lỗi phiếu DV tự hết khi người dùng sửa phần liên quan.
  const splitInputs = JSON.stringify([
    splitsSignature(state.items),
    splits.total,
    !!state.otherNote.trim(),
    draft.paymentContent,
    !!draft.note.trim(),
  ]);
  React.useEffect(() => setSplitError(null), [splitInputs]);

  /** Kiểm lỗi; hợp lệ thì trả body, không thì `null`. */
  const validate = () => {
    const statement = preset?.statement
      ? validateStatementReceipt(draft, state.items, preset.statement.debt)
      : null;
    const found = {
      ...validateGarageVoucherDraft(
        draft,
        editing ? (record?.paymentContent ?? undefined) : undefined,
      ),
      ...statement?.errors,
    };
    setErrors(found);
    const hasCase = !!splits.first;
    const unchangedEdit =
      editing &&
      !!record &&
      draft.paymentContent === (record.paymentContent ?? "") &&
      hasCase === !!(record.caseId || record.caseSplits?.length) &&
      draft.note.trim() === (record.note ?? "").trim();
    const splitCode =
      splitErrorOf(state, splits.linesOf, {
        requireReason: !fromStatement && (!editing || moneyDirty),
        checkBalance: !editing || splitsDirty,
      }) ??
      statement?.splitError ??
      (unchangedEdit
        ? null
        : validateCaseContentRequirement(
            draft.paymentContent,
            hasCase,
            draft.note,
          ));
    setSplitError(splitCode);
    return !hasGarageVoucherErrors(found) && !splitCode;
  };

  const otherNote =
    splits.first && splits.other > 0 ? state.otherNote.trim() || null : null;
  const createPayload = (): GarageCashflowCreatePayload => ({
    ...toGarageVoucherPayload(draft),
    ...qr,
    ...(splits.first
      ? { caseSplits: splitsPayload(state.items, splits.linesOfItem) }
      : {}),
    ...(otherNote ? { otherNote } : {}),
  });
  const updatePayload = (): GarageCashflowUpdatePayload => ({
    ...toGarageVoucherUpdatePayload(draft),
    ...qr,
    ...(splitsDirty
      ? { caseSplits: splitsPayload(state.items, splits.linesOfItem) }
      : {}),
    ...(otherNote !== (record?.otherNote ?? null) ? { otherNote } : {}),
  });

  return {
    draft,
    setDraft: (next: GarageCaseVoucherDraft) =>
      setState((s) => changeDraft(s, next)),
    splits,
    /** Mã lỗi đầu tiên của phần phiếu DV khi bấm lưu (`OVER_TOTAL`, `NO_LINE`...). */
    splitError,
    errors,
    qr,
    setQr,
    changeQr,
    qrDirty,
    dirty,
    context,
    validate,
    createPayload,
    updatePayload,
  };
}

export type GarageCashflowFormController = ReturnType<
  typeof useGarageCashflowForm
>;
