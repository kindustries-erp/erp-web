import type { GarageCaseDetail, GarageCaseQuotePayload } from "../../cases";
import type { GarageCaseEntryDraft } from "./garageCaseEntryDraft.helper";
import {
  activeGarageCaseLines,
  type GarageCaseEntryLineDraft,
} from "./garageCaseEntryLines.helper";

/** Có ít nhất một dòng nhập thuế suất lớn hơn 0. */
export const hasTaxedGarageCaseLine = (
  lines: ReadonlyArray<{ taxRate: number | null }>,
) => lines.some((line) => (line.taxRate ?? 0) > 0);

/** "Xuất hóa đơn" của phiếu đang lưu: theo lựa chọn đã lưu; chưa chọn thì bật khi có dòng có thuế. */
export const resolveGarageCaseWantsInvoice = (record: GarageCaseDetail) =>
  record.quoteDetail?.wantsInvoice ??
  hasTaxedGarageCaseLine(activeGarageCaseLines(record.services));

/**
 * Đổi bảng hạng mục. Bảng từ chưa có thuế sang có thuế thì tự bật "Xuất hóa đơn"; người dùng vẫn tắt được,
 * và sửa tiếp các dòng sau đó không bật lại. Bỏ hết thuế không tự tắt.
 */
export function applyGarageCaseLinesChange(
  draft: GarageCaseEntryDraft,
  lines: GarageCaseEntryLineDraft[],
): GarageCaseEntryDraft {
  const turnedOn =
    !hasTaxedGarageCaseLine(draft.lines) && hasTaxedGarageCaseLine(lines);
  return {
    ...draft,
    lines,
    quote: turnedOn ? { ...draft.quote, wantsInvoice: true } : draft.quote,
  };
}

/**
 * Phần `wantsInvoice` cần gửi. Đã lưu lựa chọn thì chỉ gửi khi đổi. Chưa lưu: gửi khi khác giá trị lúc mở form hoặc
 * khác giá trị sẽ suy ra từ các dòng mới. Phiếu KGara chỉ xét vế sau, vì gửi `quote` sẽ khóa báo giá khỏi đồng bộ.
 */
export function buildGarageCaseInvoicePatch(
  record: GarageCaseDetail | undefined,
  draft: GarageCaseEntryDraft,
): Pick<GarageCaseQuotePayload, "wantsInvoice"> {
  const { wantsInvoice } = draft.quote;
  const stored = record?.quoteDetail?.wantsInvoice ?? null;
  const before = record ? resolveGarageCaseWantsInvoice(record) : false;
  const derived = hasTaxedGarageCaseLine(draft.lines);
  const changed =
    stored !== null
      ? wantsInvoice !== stored
      : wantsInvoice !== derived ||
        (record?.origin !== "KGARA_SYNC" && wantsInvoice !== before);
  return changed ? { wantsInvoice } : {};
}
