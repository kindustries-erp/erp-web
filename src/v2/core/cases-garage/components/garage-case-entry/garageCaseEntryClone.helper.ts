import type {
  GarageCaseDetail,
  GarageCaseLine,
  GarageCaseOrigin,
} from "../../cases";
import type { GarageCaseEntryDraft } from "./garageCaseEntryDraft.helper";
import {
  createGarageCaseHeaderDraft,
  type GarageCaseHeaderKey,
} from "./garageCaseEntryHeader.helper";
import { garageLineLedgerOutsource } from "./garageCaseEntryLineCost.helper";
import {
  activeGarageCaseLines,
  createGarageCaseLineDraft,
  isGarageServiceDraft,
  type GarageCaseEntryLineDraft,
} from "./garageCaseEntryLines.helper";
import { createGarageCaseQuoteDraft } from "./garageCaseEntryQuote.helper";

/** Mốc tiến độ của phiếu gốc: phiếu nhân bản bắt đầu lại từ đầu nên để trống. */
export const GARAGE_CASE_CLONE_CLEARED_KEYS: readonly GarageCaseHeaderKey[] = [
  "receivedAt",
  "startedAt",
  "expectedCompletionAt",
  "completedAt",
  "deliveredAt",
];

/**
 * Dòng mới (không `lineId`) chép từ dòng gốc. Dòng thiếu SL hoặc đơn giá (phiếu KGara) thì quy về
 * SL × đơn giá từ tiền đang lưu, vì phiếu mới không còn dòng gốc để giữ tiền.
 */
function cloneLine(
  line: GarageCaseLine,
  index: number,
  origin: GarageCaseOrigin,
): GarageCaseEntryLineDraft {
  const draft = createGarageCaseLineDraft(line, origin);
  // Tiền gia công từ bút toán KGara chuyển thành giá vốn, vì phiếu mới không còn bút toán.
  const ledger = garageLineLedgerOutsource(line);
  const base = {
    ...draft,
    key: `clone-${index}`,
    lineId: null,
    unitCost: ledger
      ? Math.round((ledger / (draft.quantity || 1)) * 100) / 100
      : draft.unitCost,
    isOutsourced: isGarageServiceDraft(draft) && draft.isOutsourced,
  };
  if (draft.quantity !== null && draft.unitPrice !== null) return base;
  const quantity = draft.quantity || 1;
  const stored = (line.serviceAmount ?? 0) + (line.partsAmount ?? 0);
  return {
    ...base,
    quantity,
    unitPrice: draft.unitPrice ?? Math.round((stored / quantity) * 100) / 100,
  };
}

/**
 * Bản nháp tạo phiếu mới từ một phiếu có sẵn: giữ khách, xe, yêu cầu, chẩn đoán, báo giá và hạng mục;
 * bỏ mốc tiến độ; ngày báo giá là lúc mở form.
 */
export function createGarageCaseCloneDraft(
  record: GarageCaseDetail,
  now: Date = new Date(),
): GarageCaseEntryDraft {
  const header = createGarageCaseHeaderDraft(record);
  for (const key of GARAGE_CASE_CLONE_CLEARED_KEYS) header[key] = "";
  header.issuedAt = now.toISOString();
  return {
    header,
    quote: {
      ...createGarageCaseQuoteDraft(record),
      internalPaymentApplied: true,
    },
    lines: activeGarageCaseLines(record.services).map((line, i) =>
      cloneLine(line, i, record.origin),
    ),
  };
}
