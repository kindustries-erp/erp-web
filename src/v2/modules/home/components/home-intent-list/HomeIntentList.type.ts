import type { HomeIntentStatus } from "../../intents/homeIntent.type";

/** Một trang mở được từ câu "Tôi muốn…". */
export interface HomeIntentTargetView {
  key: string;
  label: string;
  href: string;
  /** Lý do khóa; có giá trị thì nút bị tắt. */
  lockedReason?: string;
  onOpen: () => void;
}

/** Một câu đã dịch xong, kèm trang đích theo người xem. */
export interface HomeIntentView {
  id: string;
  status: HomeIntentStatus;
  question: string;
  keywords: string[];
  steps: string[];
  workaround?: string;
  targets: HomeIntentTargetView[];
}

export interface HomeIntentListProps {
  intents: HomeIntentView[];
  /** Từ đang tìm; so khớp không dấu với câu hỏi và từ khóa. */
  query?: string;
  /** Câu tự bung và cuộn tới khi mở trang (từ Ctrl+K). */
  initialIntentId?: string | null;
  /** Số câu hiện lúc đầu; phần còn lại nằm sau nút "Xem tất cả". Bỏ trống thì hiện hết. */
  previewCount?: number;
}
