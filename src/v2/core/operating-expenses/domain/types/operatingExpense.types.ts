/** Nhóm chi phí trên báo cáo kết quả kinh doanh (server suy ra từ `categoryKey`). */
export enum OpexCostGroup {
  OPEX = "OPEX",
  COGS = "COGS",
  COMMISSION = "COMMISSION",
  FINANCIAL = "FINANCIAL",
}

/** Nguồn dòng: chép từ V1 trước đây hay tạo trực tiếp ở V2. */
export enum OpexSource {
  KGARA_V1 = "KGARA_V1",
  NATIVE = "NATIVE",
}

export enum OpexRecurrenceType {
  MONTHLY = "monthly",
}

/** Phạm vi áp dụng khi sửa một dòng lặp tháng. */
export enum OpexRecurrenceScope {
  THIS = "this",
  THIS_AND_FUTURE = "this_and_future",
}

export interface OpexBranchRef {
  id: string;
  code: string;
  name: string;
}

/** Bản ghi chi phí như API V2 trả về. Tiền là chuỗi numeric để không mất chính xác. */
export interface OperatingExpenseRecord {
  id: string;
  extraData: Record<string, unknown>;
  periodYear: number;
  periodMonth: number;
  /** Dạng `MM/YYYY` */
  period: string;
  /** Ngày 1 của kỳ, `YYYY-MM-DD` */
  periodStart: string;
  categoryKey: string;
  categoryName: string;
  costGroup: OpexCostGroup;
  amount: string;
  ojAmount: string;
  note?: string | null;
  recurrenceType?: OpexRecurrenceType | null;
  recurrenceUntilYear?: number | null;
  recurrenceUntilMonth?: number | null;
  recurrenceAnchorId?: string | null;
  source: OpexSource;
  sourceCashflowVoucherId?: string | null;
  /** Dòng sinh từ phiếu chi: chỉ sửa qua phiếu gốc */
  isReadOnly: boolean;
  branchIds: string[];
  branches: OpexBranchRef[];
  createdBy?: string | null;
  updatedBy?: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Giá trị form tạo/sửa. Tiền giữ dạng chuỗi số (có thể âm, tối đa 2 số lẻ). */
export interface OperatingExpenseFormValue {
  periodYear: number;
  periodMonth: number;
  categoryKey: string;
  categoryName: string;
  amount: string;
  ojAmount: string;
  note: string;
  recurring: boolean;
  recurrenceUntilYear: number | null;
  recurrenceUntilMonth: number | null;
  branchIds: string[];
}

export interface OpexApplyRecurringResult {
  updated: number;
  created: number;
  total: number;
  anchorId?: string;
}
