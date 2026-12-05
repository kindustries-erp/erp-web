import * as React from "react";
import type {
  CashflowQrChangeMeta,
  CashflowVoucherQrFields,
} from "@/v2/core/cashflow-vouchers";
import {
  createGarageVoucherDraft,
  garageVoucherDraftFromRecord,
  hasGarageVoucherErrors,
  toGarageVoucherPayload,
  toGarageVoucherUpdatePayload,
  validateGarageVoucherDraft,
  type GarageCaseVoucherContext,
  type GarageCaseVoucherDraft,
  type GarageCaseVoucherErrors,
} from "@/v2/core/cases-garage";
import type {
  GarageCashflowCaseOption,
  GarageCashflowCreatePayload,
  GarageCashflowRow,
  GarageCashflowUpdatePayload,
} from "../../api";
import type { GarageCashflowDrawerPreset } from "./GarageCashflowDrawer.type";
import { useGarageCashflowCaseSplits } from "./GarageCashflowDrawer.splits.hook";

const EMPTY_CONTEXT: GarageCaseVoucherContext = { caseCode: "" };

/** 6 field chuyển khoản của phiếu đang sửa (phiếu mới: rỗng). */
export const pickVoucherQr = (
  record?: CashflowVoucherQrFields,
): CashflowVoucherQrFields =>
  record
    ? {
        qrCompanyAccountId: record.qrCompanyAccountId ?? null,
        qrBankBin: record.qrBankBin ?? null,
        qrBankCode: record.qrBankCode ?? null,
        qrAccountNumber: record.qrAccountNumber ?? null,
        qrAccountName: record.qrAccountName ?? null,
        qrTransferContent: record.qrTransferContent ?? null,
      }
    : {};

const QR_KEYS = Object.keys(
  pickVoucherQr({}),
) as (keyof CashflowVoucherQrFields)[];

/** Hai bộ field chuyển khoản giống nhau (coi `undefined` như `null`). */
const sameQr = (a: CashflowVoucherQrFields, b: CashflowVoucherQrFields) =>
  QR_KEYS.every((key) => (a[key] ?? null) === (b[key] ?? null));

/** Form phiếu: nháp, các phiếu DV cấn trừ (phiếu DV đầu điền biển số, đối tượng), kiểm lỗi, dựng body tạo / sửa. */
export function useGarageCashflowForm(
  record: GarageCashflowRow | undefined,
  editing: boolean,
  caseCode: string | null,
  initialType: GarageCaseVoucherDraft["voucherType"] = "RECEIPT",
  initialExpected = false,
  preset?: GarageCashflowDrawerPreset,
) {
  const initial = React.useCallback(() => {
    if (editing && record) return garageVoucherDraftFromRecord(record);
    const base = createGarageVoucherDraft(EMPTY_CONTEXT, initialType);
    const presetCase = preset?.case;
    return {
      ...base,
      // Mở từ công nợ: biển số và đối tượng (phiếu thu) lấy từ xe và phiếu DV đã chọn.
      amount: preset?.amount ?? base.amount,
      licensePlate: preset?.licensePlate ?? presetCase?.licensePlate ?? "",
      partnerName:
        initialType === "RECEIPT" ? (presetCase?.customerName ?? "") : "",
      expected: initialExpected,
    };
  }, [editing, initialExpected, initialType, preset, record]);
  // Phiếu DV chọn sẵn: một giá trị ổn định theo `preset`, không đổi theo số tiền đang gõ.
  const presetSplit = React.useMemo(
    () =>
      preset?.case
        ? { option: preset.case, amount: preset.amount ?? null }
        : null,
    [preset],
  );
  const [draft, setDraft] = React.useState<GarageCaseVoucherDraft>(initial);
  const splits = useGarageCashflowCaseSplits(
    record,
    editing,
    caseCode,
    draft.amount,
    draft.voucherType,
    presetSplit,
  );
  const [splitError, setSplitError] = React.useState<string | null>(null);
  const [errors, setErrors] = React.useState<GarageCaseVoucherErrors>({});
  const [qr, setQr] = React.useState<CashflowVoucherQrFields>(() =>
    pickVoucherQr(editing ? record : undefined),
  );
  // Mốc so "đã sửa" của QR: thay đổi section tự làm (`meta.auto`) dời mốc theo, không tính là sửa.
  const [qrBase, setQrBase] = React.useState(qr);

  React.useEffect(() => {
    const nextQr = pickVoucherQr(editing ? record : undefined);
    setDraft(initial());
    setErrors({});
    setSplitError(null);
    setQr(nextQr);
    setQrBase(nextQr);
  }, [editing, initial, record]);

  const changeQr = (
    next: CashflowVoucherQrFields,
    meta?: CashflowQrChangeMeta,
  ) => {
    setQr(next);
    if (meta?.auto) setQrBase(next);
  };

  const dirty =
    JSON.stringify(draft) !== JSON.stringify(initial()) ||
    splits.dirty ||
    !sameQr(qr, qrBase);

  /** Chọn phiếu DV cho dòng `index`; phiếu DV đầu điền sẵn biển số và đối tượng còn trống. */
  const pickCase = (index: number, next: GarageCashflowCaseOption | null) => {
    splits.pick(index, next);
    if (!next || splits.items.slice(0, index).some((i) => i.caseId)) return;
    setDraft((d) => ({
      ...d,
      licensePlate: d.licensePlate?.trim()
        ? d.licensePlate
        : (next.licensePlate ?? ""),
      partnerName:
        d.voucherType === "RECEIPT" && !d.partnerName.trim()
          ? (next.customerName ?? "")
          : d.partnerName,
    }));
  };

  const context: GarageCaseVoucherContext = {
    caseCode: splits.first?.caseCode ?? "",
    licensePlate: splits.first?.licensePlate,
  };

  /** Kiểm lỗi; hợp lệ thì trả body, không thì `null`. */
  const validate = () => {
    const found = validateGarageVoucherDraft(
      draft,
      editing ? (record?.paymentContent ?? undefined) : undefined,
    );
    setErrors(found);
    const splitCode = splits.errors[0] ?? null;
    setSplitError(splitCode);
    return !hasGarageVoucherErrors(found) && !splitCode;
  };

  const createPayload = (): GarageCashflowCreatePayload => ({
    ...toGarageVoucherPayload(draft),
    ...qr,
    ...(splits.first ? { caseSplits: splits.payload() } : {}),
  });
  const updatePayload = (): GarageCashflowUpdatePayload => ({
    ...toGarageVoucherUpdatePayload(draft),
    ...qr,
    ...(splits.dirty ? { caseSplits: splits.payload() } : {}),
  });

  return {
    draft,
    setDraft,
    splits,
    pickCase,
    /** Mã lỗi đầu tiên của danh sách chia khi bấm lưu (`OVER_TOTAL`, `MISSING_CASE`...). */
    splitError,
    errors,
    qr,
    setQr,
    changeQr,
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
