/** Kết quả chẩn đoán "vì sao còn nợ", khớp response `POST <base>/ask`. */
export type DebtDiagnosisParty = "CUSTOMER" | "INSURER";

export type DebtDiagnosisInvoiceStatus =
  | "OK"
  | "MISMATCH"
  | "MISSING"
  | "NOT_REQUIRED";

/** NOT_REQUIRED: phiếu không xuất hóa đơn nên không đối chiếu sao kê. */
export type DebtDiagnosisEvidence =
  | "LINKED"
  | "MATCHED"
  | "NOT_BANK"
  | "NONE"
  | "NOT_REQUIRED";

export type DebtDiagnosisSignal =
  | "PLATE"
  | "CASE_CODE"
  | "INVOICE_NO"
  | "NAME"
  | "AMOUNT"
  | "OTHER_PLATE";

export const DEBT_DIAGNOSIS_VERDICTS = [
  "NOT_CHECKED",
  "PAID",
  "PAID_NO_EVIDENCE",
  "OVERPAID",
  "UNDERPAID",
  "UNDERPAID_NO_EVIDENCE",
  "UNPAID",
  "MONEY_FOUND_EXACT",
  "MONEY_FOUND_LESS",
  "MONEY_FOUND_MORE",
] as const;
export type DebtDiagnosisVerdict = (typeof DEBT_DIAGNOSIS_VERDICTS)[number];

export interface DebtDiagnosisBankLine {
  id: string;
  code: string | null;
  /** BANK: sao kê ngân hàng; CASH: sổ quỹ */
  sourceType: string;
  /** Tài khoản công ty nhận tiền; null khi là sổ quỹ */
  bankAccountId: string | null;
  date: string;
  amount: number;
  /** Phần còn lại sau khi trừ các phiếu khác đã dùng */
  available: number;
  senderName: string | null;
  description: string | null;
  signals: DebtDiagnosisSignal[];
  strength: "STRONG" | "LIKELY" | "POSSIBLE";
  usedByCaseCodes: string[];
  /** Mọi phiếu còn hiệu lực đang gắn dòng này; có thì không lập thêm phiếu thu */
  receiptCodes: string[];
  confirmation: {
    id: string;
    party: DebtDiagnosisParty;
    byName: string | null;
    at: string;
  } | null;
}

export interface DebtDiagnosisReceipt {
  id: string;
  code: string;
  date: string | null;
  amount: number;
  method: string | null;
  /** Phần tiền của phiếu thu chưa chia cho phiếu dịch vụ nào */
  unallocated: number;
  evidence: DebtDiagnosisEvidence;
  bankLine: DebtDiagnosisBankLine | null;
}

export interface DebtDiagnosisPartyResult {
  party: DebtDiagnosisParty;
  expected: number;
  paid: number;
  outstanding: number;
  verdict: DebtDiagnosisVerdict;
  foundAmount: number;
  /** Dương: còn thiếu; âm: dư */
  difference: number;
  receipts: DebtDiagnosisReceipt[];
  candidates: DebtDiagnosisBankLine[];
}

export interface DebtDiagnosisCase {
  caseId: string;
  caseCode: string;
  licensePlate: string | null;
  customerName: string | null;
  insurerName: string | null;
  completedDate: string | null;
  total: number;
  outstanding: number;
  invoice: {
    status: DebtDiagnosisInvoiceStatus;
    expected: number;
    actual: number;
    difference: number;
    items: {
      id: string;
      /** V2 mở bằng drawer hóa đơn V2; V1 mở bằng màn hình hóa đơn cũ. */
      source: "V2" | "V1";
      invoiceNo: string;
      total: number;
    }[];
  };
  ledgerDifference: number;
  parties: DebtDiagnosisPartyResult[];
}

export interface DebtDiagnosisChoice {
  key: string;
  licensePlate: string | null;
  customerName: string | null;
  caseCount: number;
  outstanding: number;
  query: string;
  /** Có khi hỏi bằng số phiếu hoặc số tiền: lựa chọn là một phiếu, không phải cả xe. */
  match?: {
    caseId: string;
    caseCode: string;
    matchedBy: DebtDiagnosisMatchedBy[];
    voucherCodes: string[];
  };
}

/** Phần của phiếu dịch vụ khớp với câu hỏi. */
export type DebtDiagnosisMatchedBy =
  | "PLATE"
  | "CODE"
  | "NAME"
  | "TOTAL"
  | "CUSTOMER"
  | "INSURER"
  | "OUTSTANDING"
  | "RECEIPT"
  | "PAYMENT";

export type DebtDiagnosisAnswer =
  | {
      type: "DIAGNOSIS";
      licensePlate: string | null;
      customerName: string | null;
      outstanding: number;
      cases: DebtDiagnosisCase[];
      omittedCases: number;
      coverage: { bankTo: string | null; cashTo: string | null };
    }
  | { type: "CHOICES"; choices: DebtDiagnosisChoice[]; total: number }
  | {
      /** Có phiếu dịch vụ nhưng chưa phiếu nào có khoản phải thu. */
      type: "NO_DEBT";
      cases: {
        caseId: string;
        caseCode: string;
        licensePlate: string | null;
        statusName: string;
      }[];
      total: number;
    }
  | { type: "NOT_FOUND" };

export interface DebtDiagnosisConfirmInput {
  caseId: string;
  managementId: string;
  party: DebtDiagnosisParty;
}

/** Dòng sao kê người dùng chọn để lập phiếu thu, và phiếu dịch vụ đang xem. */
export interface DebtDiagnosisReceiptSource {
  case: DebtDiagnosisCase;
  party: DebtDiagnosisParty;
  line: DebtDiagnosisBankLine;
}

/** Mở form phiếu thu của module; lưu xong thì gọi `onCreated` để chat hỏi lại. */
export type DebtDiagnosisCreateReceipt = (
  source: DebtDiagnosisReceiptSource,
  onCreated: () => void,
) => void;

export interface DebtDiagnosisApi {
  /** `caseId`: phiếu đã chọn trong danh sách, dùng thay câu hỏi. */
  ask: (question: string, caseId?: string) => Promise<DebtDiagnosisAnswer>;
  confirm: (input: DebtDiagnosisConfirmInput) => Promise<void>;
  removeConfirmation: (id: string) => Promise<void>;
}
