import type * as React from "react";
import type { GarageCaseDetail, GarageCasePlateLookup } from "../../../cases";
import type { GarageCaseInternalPrint } from "../garage-case-entry-internal/GarageCaseInternalModal";
import type {
  GarageCaseEntryDraft,
  GarageCaseEntryErrors,
} from "../garageCaseEntryDraft.helper";
import type {
  GarageCaseHeaderDraft,
  GarageCaseHeaderKey,
} from "../garageCaseEntryHeader.helper";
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

export interface GarageCaseEntryRevertTarget {
  lineId?: string;
  fields?: string[];
}

export interface GarageCaseEntryViewProps {
  record: GarageCaseDetail;
  /** Có là đang sửa; bỏ trống là chỉ xem. */
  form?: GarageCaseEntryForm;
  /** Về giá trị KGara (chỉ khi xem); bỏ trống thì ẩn nút. */
  onRevert?: (target: GarageCaseEntryRevertTarget) => void;
  /** Cảnh báo dữ liệu trên cùng, do tầng module ghép. */
  notice?: React.ReactNode;
  /** Ô thêm ở đầu cột Thông tin báo giá (Phân loại, Cố vấn dịch vụ), do tầng module ghép. */
  quoteExtra?: React.ReactNode;
  /** Nhóm quản lý phiếu trong drawer "Thông tin khác", do tầng module ghép. */
  moreExtra?: React.ReactNode;
  /** Ô đầu phiếu đã có trong `moreExtra` hoặc `quoteExtra`, không lặp ở phần Thông tin xe. */
  excludeHeaderKeys?: ReadonlySet<GarageCaseHeaderKey>;
  /** Khối cuối phần Xuất hóa đơn (ví dụ Hóa đơn nháp Viettel), do tầng module ghép. */
  invoiceExtra?: React.ReactNode;
  /** In lợi nhuận dự kiến còn thiếu giá vốn: mở modal nội bộ với nút "Lưu và in". */
  internalPrint?: GarageCaseInternalPrint & {
    open: boolean;
    onClose: () => void;
  };
}
