import type * as React from "react";
import type { ColumnValueType } from "@/v2/shared/types/v2-table";

export interface V2FilterCardProps {
  /** Khóa cột; dùng làm id `filter-card-<columnKey>` để cuộn tới */
  columnKey: string;
  title: string;
  valueType: ColumnValueType;
  /** Cột đang có bộ lọc */
  active?: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Chỉ được render khi card mở */
  children: React.ReactNode;
  className?: string;
}

export interface V2FilterRowProps extends Omit<
  V2FilterCardProps,
  "valueType" | "active"
> {
  /** Tóm tắt điều kiện đang lọc; có giá trị thì dòng được coi là đang lọc */
  summary?: string;
  /** Gỡ điều kiện của cột ngay trên dòng, không cần mở */
  onClear?: () => void;
  /** Nút phụ rộng 28px nằm trên dòng, trước mũi tên mở (ví dụ sắp xếp) */
  action?: React.ReactNode;
  /** Bộ lọc đang được ghim ra ngoài bảng */
  pinned?: boolean;
  /** Có handler thì hiện nút ghim trên dòng */
  onTogglePin?: () => void;
  /** Dòng cao 44px cho màn hình cảm ứng */
  touch?: boolean;
}
