import {
  createGarageVoucherDraft,
  type GarageCaseVoucherContext,
  type GarageCaseVoucherDraft,
} from "@/v2/core/cases-garage";
import type { GarageCashflowSplitPreset } from "./GarageCashflowDrawer.splits.hook";
import type { GarageCashflowDrawerPreset } from "./GarageCashflowDrawer.type";

const EMPTY_CONTEXT: GarageCaseVoucherContext = { caseCode: "" };

/**
 * Nháp khi tạo phiếu mới. Mở từ công nợ thì điền biển số, số tiền và đối tượng (phiếu thu)
 * lấy từ xe và phiếu DV đã chọn.
 */
export function createGarageCashflowDraft(
  initialType: GarageCaseVoucherDraft["voucherType"],
  initialExpected: boolean,
  preset?: GarageCashflowDrawerPreset,
): GarageCaseVoucherDraft {
  const base = createGarageVoucherDraft(EMPTY_CONTEXT, initialType);
  const presetCase = preset?.case;
  return {
    ...base,
    amount: preset?.amount ?? base.amount,
    licensePlate: preset?.licensePlate ?? presetCase?.licensePlate ?? "",
    partnerName:
      initialType === "RECEIPT" ? (presetCase?.customerName ?? "") : "",
    expected: initialExpected,
  };
}

/** Phiếu DV chọn sẵn thành dòng chia đầu tiên khi tạo mới (số tiền cố định theo preset). */
export function presetCaseSplit(
  preset?: GarageCashflowDrawerPreset,
): GarageCashflowSplitPreset | null {
  return preset?.case
    ? { option: preset.case, amount: preset.amount ?? null }
    : null;
}
