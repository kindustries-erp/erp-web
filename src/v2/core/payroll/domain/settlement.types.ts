import type { PayrollLine, PayslipResult } from "./payroll.types";

/** Đã gửi chờ trả lời, đã xác nhận đúng, báo có sai sót. */
export type SlipStatus = "SENT" | "CONFIRMED" | "DISPUTED";

interface SlipAnswer {
  status: SlipStatus;
  sentAt: string;
  answeredAt: string | null;
  reason: string | null;
  reply: string | null;
}

export interface PayrollSlip extends SlipAnswer {
  employeeId: string;
  /** Nhân viên ký giấy, HCNS ghi nhận thay. */
  onPaper: boolean;
  /** Số lương đã đổi sau khi gửi. */
  stale: boolean;
}

/** Dòng lương đủ để hiện phiếu; bản của nhân viên không có phần công ty chi trả. */
export type PayslipLine = Omit<PayrollLine, "costs" | "result"> & {
  costs?: PayrollLine["costs"];
  result: Omit<PayslipResult, "employerCost" | "warnings"> &
    Partial<Pick<PayslipResult, "employerCost" | "warnings">>;
};

export interface MyPayslip extends SlipAnswer {
  id: string;
  period: string;
  branchName: string;
  line: PayslipLine;
}

export interface MyPayslips {
  /** Tài khoản đã nối với hồ sơ nhân viên. */
  linked: boolean;
  slips: MyPayslip[];
}

export interface PayMatch {
  id: string;
  lineId: string;
  voucherId: string;
  amount: number;
  /** `null`: phiếu chi đã bị xóa hoặc hủy nên không tính là đã trả. */
  voucherCode: string | null;
  date: string | null;
}

export interface PaymentLine {
  lineId: string;
  employeeId: string;
  employeeCode: string;
  fullName: string;
  net: number;
  paid: number;
  remaining: number;
  matches: PayMatch[];
}

export interface PayMatchItem {
  lineId: string;
  amount: number;
}

export interface PayVoucher {
  id: string;
  code: string;
  date: string;
  source: "BANK" | "CASH";
  amount: number;
  description: string | null;
  matched: number;
  suggestion: {
    reason: "ALL" | "NAME" | "AMOUNT";
    items: PayMatchItem[];
  } | null;
}

export interface PayrollPayments {
  period: string;
  locked: boolean;
  lines: PaymentLine[];
  vouchers: PayVoucher[];
  totals: { net: number; paid: number; remaining: number };
}
