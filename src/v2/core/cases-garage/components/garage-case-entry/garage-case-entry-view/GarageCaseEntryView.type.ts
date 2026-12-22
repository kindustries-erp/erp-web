import type { GarageCasePlateLookup } from "../../../cases";
import type {
  GarageCaseEntryDraft,
  GarageCaseEntryErrors,
} from "../garageCaseEntryDraft.helper";
import type { GarageCaseHeaderDraft } from "../garageCaseEntryHeader.helper";
import type { GarageCaseEntryLineDraft } from "../garageCaseEntryLines.helper";
import type { GarageCaseQuoteDraft } from "../garageCaseEntryQuote.helper";

/** Bản nháp đang sửa và các thao tác, do tầng module cấp. */
export interface GarageCaseEntryForm {
  draft: GarageCaseEntryDraft;
  errors: GarageCaseEntryErrors | null;
  onHeaderChange: (header: GarageCaseHeaderDraft) => void;
  onQuoteChange: (quote: GarageCaseQuoteDraft) => void;
  onLinesChange: (lines: GarageCaseEntryLineDraft[]) => void;
  /** Đổi báo giá cùng bảng hạng mục trong một lần (bật xuất hóa đơn kèm thuế suất). */
  onQuoteAndLinesChange: (
    quote: GarageCaseQuoteDraft,
    lines: GarageCaseEntryLineDraft[],
  ) => void;
  onAddLine: (productTypeCode?: string) => void;
  /** Gợi ý biển số đã từng làm; chỉ form tạo phiếu cấp. */
  plateLookup?: GarageCasePlateLookup;
}
