/** Dòng tiền dùng để cấn trừ. Lõi không biết đích là hóa đơn hay chứng từ nào khác. */
export interface NetoffSource {
  id: string;
  code: string;
  direction: "IN" | "OUT";
  amount: number;
  used: number;
  remaining: number;
  blockedReason: string | null;
  /** Đã có bút toán: cấn trừ sẽ sinh lại bút toán. */
  journalPosted: boolean;
}

/** Một phân bổ còn hiệu lực của dòng tiền. */
export interface NetoffAllocationItem {
  id: string;
  targetId: string;
  code: string;
  issueDate: string | null;
  partnerName: string | null;
  totalAmount: number;
  /** Số còn phải cấn của chứng từ sau mọi cấn trừ. */
  invoiceRemaining: number;
  amount: number;
  origin: string;
}

/** Chứng từ còn dư có thể cấn. */
export interface NetoffCandidate {
  targetId: string;
  code: string;
  issueDate: string | null;
  partnerName: string | null;
  remaining: number;
  reasons: string[];
}

export interface NetoffDraftLine {
  targetId: string;
  code: string;
  partnerName: string | null;
  remaining: number;
  amount: number | null;
}

export interface NetoffLineInput {
  targetId: string;
  amount: number;
}
