import type { GarageCaseDetail, GarageCaseLine } from "../../cases";
import {
  activeGarageCaseLines,
  createGarageCaseLineDraft,
  isBlankGarageCaseLine,
  isGarageServiceDraft,
  type GarageCaseEntryLineDraft,
} from "./garageCaseEntryLines.helper";
import { garageLineLedgerOutsource } from "./garageCaseEntryLineCost.helper";

/**
 * Dòng thiếu giá vốn: phụ tùng chưa nhập giá vốn, hoặc dịch vụ có đánh dấu gia công ngoài (GCN) mà chưa nhập tiền.
 * Số 0 là đã nhập. Dòng có tiền gia công từ bút toán KGara thì không thiếu; dòng trống bỏ qua.
 */
export function isGarageLineCostMissing(
  draft: GarageCaseEntryLineDraft,
  original?: GarageCaseLine,
): boolean {
  if (draft.unitCost !== null || isBlankGarageCaseLine(draft)) return false;
  if (garageLineLedgerOutsource(original)) return false;
  return !isGarageServiceDraft(draft) || draft.isOutsourced;
}

/** Khóa các dòng thiếu giá vốn của phiếu: theo bản nháp nếu đang sửa, không thì theo dòng đang lưu. */
export function findGarageCaseMissingCostLines(
  record: Pick<GarageCaseDetail, "services" | "origin">,
  drafts?: readonly GarageCaseEntryLineDraft[],
): string[] {
  const originals = activeGarageCaseLines(record.services);
  const byId = new Map(originals.map((line) => [line.id, line]));
  const rows =
    drafts ??
    originals.map((line) => createGarageCaseLineDraft(line, record.origin));
  return rows
    .filter((row) =>
      isGarageLineCostMissing(
        row,
        row.lineId ? byId.get(row.lineId) : undefined,
      ),
    )
    .map((row) => row.key);
}
