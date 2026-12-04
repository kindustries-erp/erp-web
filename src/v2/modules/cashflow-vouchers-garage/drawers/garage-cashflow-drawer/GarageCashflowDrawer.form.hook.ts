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

/** Form phiếu: nháp, phiếu DV đã chọn (điền biển số, đối tượng), kiểm lỗi, dựng body tạo / sửa. */
export function useGarageCashflowForm(
  record: GarageCashflowRow | undefined,
  editing: boolean,
  caseCode: string | null,
  initialType: GarageCaseVoucherDraft["voucherType"] = "RECEIPT",
  initialExpected = false,
) {
  const initial = React.useCallback(
    () =>
      editing && record
        ? garageVoucherDraftFromRecord(record)
        : {
            ...createGarageVoucherDraft(EMPTY_CONTEXT, initialType),
            licensePlate: "",
            expected: initialExpected,
          },
    [editing, initialExpected, initialType, record],
  );
  const initialCase = React.useCallback(
    (): GarageCashflowCaseOption | null =>
      editing && record?.caseId
        ? {
            id: record.caseId,
            caseCode: caseCode ?? record.licensePlate ?? record.caseId,
            licensePlate: record.licensePlate,
            customerName: null,
          }
        : null,
    [caseCode, editing, record],
  );
  const [draft, setDraft] = React.useState<GarageCaseVoucherDraft>(initial);
  const [picked, setPicked] = React.useState(initialCase);
  const [errors, setErrors] = React.useState<GarageCaseVoucherErrors>({});
  const [qr, setQr] = React.useState<CashflowVoucherQrFields>(() =>
    pickVoucherQr(editing ? record : undefined),
  );
  // Mốc so "đã sửa" của QR: thay đổi section tự làm (`meta.auto`) dời mốc theo, không tính là sửa.
  const [qrBase, setQrBase] = React.useState(qr);

  React.useEffect(() => {
    const nextQr = pickVoucherQr(editing ? record : undefined);
    setDraft(initial());
    setPicked(initialCase());
    setErrors({});
    setQr(nextQr);
    setQrBase(nextQr);
  }, [editing, initial, initialCase, record]);

  const changeQr = (
    next: CashflowVoucherQrFields,
    meta?: CashflowQrChangeMeta,
  ) => {
    setQr(next);
    if (meta?.auto) setQrBase(next);
  };

  const dirty =
    JSON.stringify(draft) !== JSON.stringify(initial()) ||
    (picked?.id ?? null) !== (initialCase()?.id ?? null) ||
    !sameQr(qr, qrBase);

  const pickCase = (next: GarageCashflowCaseOption | null) => {
    setPicked(next);
    if (!next) return;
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
    caseCode: picked?.caseCode ?? "",
    licensePlate: picked?.licensePlate,
    customerName: picked?.customerName,
  };

  /** Kiểm lỗi; hợp lệ thì trả body, không thì `null`. */
  const validate = () => {
    const found = validateGarageVoucherDraft(
      draft,
      editing ? (record?.paymentContent ?? undefined) : undefined,
    );
    setErrors(found);
    return !hasGarageVoucherErrors(found);
  };

  const createPayload = (): GarageCashflowCreatePayload => ({
    ...toGarageVoucherPayload(draft),
    ...qr,
    ...(picked ? { caseId: picked.id } : {}),
  });
  const updatePayload = (): GarageCashflowUpdatePayload => ({
    ...toGarageVoucherUpdatePayload(draft),
    ...qr,
    ...(picked ? { caseId: picked.id } : {}),
  });

  return {
    draft,
    setDraft,
    picked,
    pickCase,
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
