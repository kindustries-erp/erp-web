import type { SectionProcessCardDef } from "../data/process/sectionProcess.type";

/** `partial`: làm được một phần; `missing`: phần mềm chưa có chức năng. */
export type HomeIntentStatus = "available" | "partial" | "missing";

/** Một việc người dùng muốn làm và các trang để làm việc đó. */
export interface HomeIntentDef {
  id: string;
  /** Các phân hệ (`?group=`) hiện câu này. */
  groups: string[];
  status: HomeIntentStatus;
  /** Trang mở được từ câu này; câu `missing` không có trang. */
  targets: SectionProcessCardDef[];
}

/** Nội dung một câu. Nhãn nút, tab trong ngoặc “ ” phải khớp nhãn thật trên màn hình. */
export interface HomeIntentContent {
  question: string;
  /** Từ người dùng hay gõ khi tìm, ngoài chính câu hỏi. */
  keywords: string[];
  steps: string[];
  /** Phần chưa làm được và cách làm tạm. Bắt buộc với câu `partial` và `missing`. */
  workaround?: string;
}

export type HomeIntentContentMap = Record<string, HomeIntentContent>;
