import * as React from "react";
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

/** Form phiếu: nháp, phiếu DV đã chọn (điền biển số, đối tượng), kiểm lỗi, dựng body tạo / sửa. */
export function useGarageCashflowForm(
  record: GarageCashflowRow | undefined,
  editing: boolean,
  caseCode: string | null,
) {
  const initial = React.useCallback(
    () =>
      editing && record
        ? garageVoucherDraftFromRecord(record)
        : { ...createGarageVoucherDraft(EMPTY_CONTEXT), licensePlate: "" },
    [editing, record],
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

  React.useEffect(() => {
    setDraft(initial());
    setPicked(initialCase());
    setErrors({});
  }, [initial, initialCase]);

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
    ...(picked ? { caseId: picked.id } : {}),
  });
  const updatePayload = (): GarageCashflowUpdatePayload => ({
    ...toGarageVoucherUpdatePayload(draft),
    ...(picked ? { caseId: picked.id } : {}),
  });

  return {
    draft,
    setDraft,
    picked,
    pickCase,
    errors,
    context,
    validate,
    createPayload,
    updatePayload,
  };
}

export type GarageCashflowFormController = ReturnType<
  typeof useGarageCashflowForm
>;
