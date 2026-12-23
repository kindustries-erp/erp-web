import type React from "react";
import type { V2BaseProps } from "@/v2/shared/types";

export type V2SearchSection = "calculator" | "open-tab" | "menu" | "intent";

export interface V2SearchItem {
  id: string;
  title: string;
  category?: string;
  group?: string;
  keywords?: string[];
  icon?: React.ReactNode;
  /** Nhóm hiển thị: tab đang mở, mục menu hoặc câu "Tôi muốn…" */
  section?: V2SearchSection;
  /** Section `intent`: phân hệ có trang quy trình chứa câu này. */
  processGroup?: string;
  /** Section `intent`: id câu "Tôi muốn…" cần bung khi mở trang quy trình. */
  intentId?: string;
  /** Định danh instance của tab (ví dụ "erp-invoices-in__2") */
  instanceId?: string;
  /** Tab đang được xem */
  isActive?: boolean;
  /** Tab đã ghim */
  isPinned?: boolean;
  /** Giá trị số thô để copy khi section là calculator */
  calculatorValue?: string;
  /** Biểu thức hiển thị khi section là calculator */
  calculatorExpression?: string;
  /** Item chỉ mở máy tính nổi (từ khóa fx570 / máy tính) */
  calculatorActionOnly?: boolean;
}

/** Tab đang mở đưa vào Ctrl+K; cần pageKey để ẩn mục menu trùng trang */
export interface V2OpenTabItem extends V2SearchItem {
  pageKey: string;
  instanceId: string;
  isActive: boolean;
  isPinned: boolean;
  /** Mốc thời gian tab được dùng lần cuối (ms); thiếu thì coi như 0 */
  lastActiveAt?: number;
}

export interface V2UniversalSearchModalProps extends Omit<
  V2BaseProps,
  "onSelect"
> {
  open: boolean;
  onClose: () => void;
  onSelect: (item: V2SearchItem) => void;
  items?: V2SearchItem[];
}

export interface V2UniversalSearchViewProps {
  open: boolean;
  onClose: () => void;
  query: string;
  setQuery: (q: string) => void;
  results: V2SearchItem[];
  selectedIndex: number;
  setSelectedIndex: (idx: number) => void;
  handleKeyDown: (e: React.KeyboardEvent) => void;
  handleSelect: (item: V2SearchItem) => void;
  onOpenFloatingCalculator?: (item?: V2SearchItem) => void;
  copiedCalculator?: boolean;
  inputRef: React.RefObject<HTMLInputElement>;
}
