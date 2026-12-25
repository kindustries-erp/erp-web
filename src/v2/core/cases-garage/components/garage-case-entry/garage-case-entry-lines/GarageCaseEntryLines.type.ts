import type { GarageCaseLine, GarageCaseOrigin } from "../../../cases";
import type { GarageCaseEntryLineDraft } from "../garageCaseEntryLines.helper";

export interface GarageCaseEntryLinesProps {
  /** Dòng đang lưu của phiếu. */
  lines?: GarageCaseLine[];
  /** Có bản nháp là đang sửa; bỏ trống là chỉ xem. */
  drafts?: GarageCaseEntryLineDraft[];
  /** Khóa dòng sai sau lần bấm Lưu. */
  errors?: readonly string[];
  /** Khóa dòng sai thuế suất khi xuất hóa đơn. */
  taxErrors?: readonly string[];
  onChange?: (drafts: GarageCaseEntryLineDraft[]) => void;
  /** Thêm dòng trống (loại mặc định phụ tùng; chọn hàng từ danh mục thì tự đổi loại). */
  onAdd?: () => void;
  /** Về giá trị KGara của một dòng (chỉ khi xem); bỏ trống thì ẩn nút. */
  onRevertLine?: (lineId: string) => void;
  /** Hiện cột thuế (theo trạng thái Xuất hóa đơn); mặc định true. */
  showTax?: boolean;
  /** Nguồn phiếu, quyết định cách đọc giá vốn đang lưu của dòng. */
  origin?: GarageCaseOrigin;
  /** Bảng gọn ở tab Chi tiết: gộp chiết khấu %/đ, thanh áp dụng nhanh đặt trên bảng. */
  compact?: boolean;
  /** Giãn hết chiều cao khung cha, chỉ bảng cuộn. */
  fillHeight?: boolean;
  /** Bấm xóa một dòng; bỏ trống thì xóa ngay (bảng hóa đơn riêng dùng để hỏi xác nhận). */
  onRemoveLine?: (key: string, index: number) => void;
  /** Nhãn bảng (aria); mặc định "Hạng mục". */
  title?: string;
  testId?: string;
  /** Câu báo dòng sai; mặc định theo quy tắc hạng mục. */
  invalidMessage?: string;
}
