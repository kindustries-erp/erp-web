import type { LucideIcon } from "lucide-react";
import type * as React from "react";

/** Trạng thái dữ liệu của một nhóm trong form, hiện bằng biểu tượng trên thanh mục lục. */
export enum V2SectionStatus {
  /** Chưa ô nào có giá trị do người dùng nhập. */
  EMPTY = "empty",
  /** Có ô bắt buộc nhưng mới điền một phần. */
  PARTIAL = "partial",
  /** Đủ ô bắt buộc (nhóm không bắt buộc: có ít nhất một giá trị). */
  COMPLETE = "complete",
  /** Nhóm đang có lỗi kiểm tra; đè lên các trạng thái khác. */
  ERROR = "error",
}

export interface V2SectionNavItem {
  /** Khớp với `sectionKey` của `DrawerSection` (hoặc `data-section-key` của phần tử đích). */
  key: string;
  label: string;
  /** Nhãn ngắn hiện trên thanh khi chật; `label` đầy đủ vẫn ở tooltip, lúc đang chọn và chữ cho trình đọc màn hình. */
  shortLabel?: string;
  /** Icon đại diện cho bước, giúp nhận biết nhanh khi thu gọn. */
  icon?: LucideIcon | React.ReactNode;
  /** Không truyền: chỉ hiện số thứ tự, không báo trạng thái. */
  status?: V2SectionStatus;
  /** Giải thích thêm trong tooltip, ví dụ "thiếu số tài khoản". */
  hint?: string;
  /** Tỉ lệ ô bắt buộc đã điền (0–1) khi `status` là `partial`; vẽ thành vòng tiến độ. */
  progress?: number;
}

/** `body`: dính đầu vùng cuộn của form (mặc định). `header`: nằm trên header drawer, vùng cuộn do `scrollRootRef` chỉ định. */
export enum V2SectionNavVariant {
  BODY = "body",
  HEADER = "header",
}

export interface V2SectionNavProps {
  items: V2SectionNavItem[];
  variant?: V2SectionNavVariant | `${V2SectionNavVariant}`;
  /** Vùng cuộn chứa các nhóm (bắt buộc khi `variant` là header, vì nav không nằm trong vùng cuộn). */
  scrollRootRef?: React.RefObject<HTMLElement | null>;
  /** Nhãn của vùng điều hướng; cũng là tiêu đề nhỏ đầu thanh (ẩn trên mobile). */
  ariaLabel: string;
  className?: string;
  "data-testid"?: string;
  /** Mục đang chọn do nơi dùng quản (nội dung chia nhiều tab/cột, không suy được từ vị trí cuộn). */
  activeKey?: string;
  /** Gọi khi bấm một mục, trước khi cuộn tới nhóm (nếu nhóm đang có trong vùng cuộn). */
  onSelect?: (key: string) => void;
}
