import {
  createGarageVoucherDraft,
  type GarageCaseVoucherContext,
  type GarageCaseVoucherDraft,
} from "@/v2/core/cases-garage";
import type {
  GarageCashflowDrawerPreset,
  GarageCashflowSplitPreset,
} from "./GarageCashflowDrawer.type";
import { statementDraft } from "./GarageCashflowDrawer.statement";

const EMPTY_CONTEXT: GarageCaseVoucherContext = { caseCode: "" };

/** Phiếu DV chọn sẵn thành các dòng chia khi tạo mới (số tiền cố định theo preset). */
export function presetCaseSplit(
  preset?: GarageCashflowDrawerPreset,
): GarageCashflowSplitPreset[] | null {
  if (preset?.cases?.length) return preset.cases;
  return preset?.case
    ? [{ option: preset.case, amount: preset.amount ?? null }]
    : null;
}

/** Giá trị chung của mọi phiếu DV chọn sẵn; khác nhau (hoặc trống) thì rỗng. */
const sharedValue = (values: (string | null | undefined)[]) => {
  const distinct = new Set(values.map((v) => v?.trim() ?? ""));
  return distinct.size === 1 ? [...distinct][0] : "";
};

/**
 * Nháp khi tạo phiếu mới. Mở từ công nợ hoặc bảng phiếu DV thì điền số tiền, biển số và đối tượng
 * (phiếu thu); nhiều phiếu DV thì biển số và đối tượng chỉ điền khi mọi phiếu giống nhau.
 */
export function createGarageCashflowDraft(
  initialType: GarageCaseVoucherDraft["voucherType"],
  initialExpected: boolean,
  preset?: GarageCashflowDrawerPreset,
): GarageCaseVoucherDraft {
  const base = createGarageVoucherDraft(EMPTY_CONTEXT, initialType);
  const options = (presetCaseSplit(preset) ?? []).map((p) => p.option);
  return {
    ...base,
    amount: preset?.amount ?? base.amount,
    licensePlate:
      preset?.licensePlate ?? sharedValue(options.map((o) => o.licensePlate)),
    partnerName:
      initialType === "RECEIPT"
        ? sharedValue(options.map((o) => o.customerName))
        : "",
    expected: initialExpected,
    ...(preset?.statement ? statementDraft(preset.statement) : {}),
  };
}
