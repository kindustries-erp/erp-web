import type { DebtDiagnosisMatchedBy } from "@/v2/core/debts";

/** Một phiếu trong danh sách để chọn. */
export interface GarageCaseAnswerChoice {
  caseId: string;
  caseCode: string;
  statusName: string;
  licensePlate: string | null;
  customerName: string | null;
  /** Ngày kết thúc; phiếu chưa xong là ngày tiếp nhận (YYYY-MM-DD). */
  day: string | null;
  matchedBy: DebtDiagnosisMatchedBy[];
  voucherCodes: string[];
}

export interface GarageCaseAnswerCase {
  caseId: string;
  caseCode: string;
  status: string;
  statusName: string;
  licensePlate: string | null;
  vehicleName: string | null;
  customerName: string | null;
  insurerName: string | null;
  receivedAt: string | null;
  completedAt: string | null;
  totalAmount: number | null;
  customerAmount: number | null;
  insurerAmount: number | null;
  paidAmount: number;
  /** `null` khi phiếu chưa kết thúc: chưa có khoản phải thu. */
  outstandingAmount: number | null;
}

/** Trả lời của `POST cases-garage/ask`. */
export type GarageCaseAnswer =
  | { type: "CASE"; case: GarageCaseAnswerCase }
  | { type: "CHOICES"; total: number; choices: GarageCaseAnswerChoice[] }
  | { type: "NOT_FOUND" };

export interface GarageCaseQuestionApi {
  /** `caseId`: phiếu đã chọn trong danh sách, dùng thay câu hỏi. */
  ask: (question: string, caseId?: string) => Promise<GarageCaseAnswer>;
}

/** Điều khiển khung chat cho phần gắn thêm dưới thẻ phiếu. */
export interface GarageCaseChatControl {
  /** Điện thoại: đóng chat để thấy form vừa mở. */
  hide: () => void;
  /** Dữ liệu phiếu vừa đổi: mở lại chat và hỏi lại phiếu. */
  refresh: () => void;
}
