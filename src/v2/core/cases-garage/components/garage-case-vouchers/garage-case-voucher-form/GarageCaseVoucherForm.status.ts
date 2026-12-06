import { V2SectionStatus } from "@/v2/shared/components/molecules/v2-section-nav";
import type {
  GarageCaseVoucherDraft,
  GarageCaseVoucherErrors,
} from "../garageCaseVoucherDraft.helper";
import type { GarageVoucherCaseSplitDraft } from "../garageVoucherCaseSplit.rule";
import {
  garageVoucherErrorSections,
  GarageVoucherNavKey,
  type GarageVoucherPartnerPlacement,
} from "./GarageCaseVoucherForm.nav";

/** Mã ô còn thiếu, dịch qua `v2.garageCaseVouchers.form.missing.<mã>`. */
export type GarageVoucherMissing =
  | "amount"
  | "paymentContent"
  | "caseRow"
  | "bank"
  | "accountNumber"
  | "companyAccount";

export interface GarageVoucherSectionState {
  status: V2SectionStatus;
  missing: GarageVoucherMissing[];
  /** Tỉ lệ ô bắt buộc đã điền (0–1) khi nhóm "chưa đủ"; thanh mục lục vẽ thành vòng tiến độ. */
  progress?: number;
}

export interface GarageVoucherSectionInput {
  draft: GarageCaseVoucherDraft;
  errors: GarageCaseVoucherErrors;
  splits?: GarageVoucherCaseSplitDraft[];
  splitError?: string | null;
  /**
   * Nhóm chuyển khoản (module tính từ dữ liệu QR): mỗi ô bắt buộc để tạo QR đã có hay chưa,
   * ví dụ phiếu chi `{ bank, accountNumber }`, phiếu thu `{ companyAccount }`; `error` khi số TK sai.
   */
  transfer?: {
    required: Partial<Record<GarageVoucherMissing, boolean>>;
    error?: boolean;
  };
  attachmentCount?: number;
  /** Chỗ đặt ô Đối tượng; `transfer` thì tên đối tượng không tính cho nhóm xe/phiếu DV. */
  partnerPlacement?: GarageVoucherPartnerPlacement;
}

const state = (
  status: V2SectionStatus,
  missing: GarageVoucherMissing[] = [],
  progress?: number,
): GarageVoucherSectionState =>
  progress === undefined ? { status, missing } : { status, missing, progress };

/** Đủ hết → đã có; có một phần → chưa đủ (kèm ô thiếu); chưa có gì → chưa có. */
function byRequired(
  filled: Partial<Record<GarageVoucherMissing, boolean>>,
): GarageVoucherSectionState {
  const keys = Object.keys(filled) as GarageVoucherMissing[];
  const missing = keys.filter((k) => !filled[k]);
  if (!keys.length || missing.length === keys.length)
    return state(V2SectionStatus.EMPTY);
  if (!missing.length) return state(V2SectionStatus.COMPLETE);
  const progress =
    Math.round(((keys.length - missing.length) / keys.length) * 100) / 100;
  return state(V2SectionStatus.PARTIAL, missing, progress);
}

const has = (text: string | undefined | null) => !!text?.trim();

/**
 * Trạng thái từng nhóm của form phiếu thu chi để hiện trên thanh mục lục.
 * Nhóm có lỗi luôn là ERROR. Nhóm không bắt buộc (đối tượng, đính kèm, ghi chú): có giá trị là đã có.
 */
export function garageVoucherSectionStates(
  input: GarageVoucherSectionInput,
): Record<GarageVoucherNavKey, GarageVoucherSectionState> {
  const { draft, splits = [], transfer } = input;
  const rowIncomplete = splits.some(
    (s) => !s.caseId || !s.amount || s.amount <= 0,
  );
  const placement = input.partnerPlacement ?? "partner";
  const partnerHasValue =
    (placement === "partner" && has(draft.partnerName)) ||
    has(draft.licensePlate) ||
    splits.some((s) => !!s.caseId);

  const result: Record<GarageVoucherNavKey, GarageVoucherSectionState> = {
    [GarageVoucherNavKey.INFO]: byRequired({
      amount: !!draft.amount && draft.amount > 0,
      paymentContent: has(draft.paymentContent),
    }),
    [GarageVoucherNavKey.PARTNER]: rowIncomplete
      ? state(V2SectionStatus.PARTIAL, ["caseRow"])
      : state(
          partnerHasValue ? V2SectionStatus.COMPLETE : V2SectionStatus.EMPTY,
        ),
    [GarageVoucherNavKey.TRANSFER]: byRequired(transfer?.required ?? {}),
    [GarageVoucherNavKey.ATTACHMENTS]: state(
      (input.attachmentCount ?? 0) > 0
        ? V2SectionStatus.COMPLETE
        : V2SectionStatus.EMPTY,
    ),
    [GarageVoucherNavKey.NOTE]: state(
      has(draft.note) ? V2SectionStatus.COMPLETE : V2SectionStatus.EMPTY,
    ),
  };

  const errorKeys = new Set(
    garageVoucherErrorSections(input.errors, placement),
  );
  if (input.splitError) errorKeys.add(GarageVoucherNavKey.PARTNER);
  if (transfer?.error) errorKeys.add(GarageVoucherNavKey.TRANSFER);
  for (const key of errorKeys)
    result[key] = state(V2SectionStatus.ERROR, result[key].missing);
  return result;
}
