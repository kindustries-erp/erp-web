export const ASSET_CLASSES = ["FIXED_ASSET", "TOOL"] as const;
export type AssetClass = (typeof ASSET_CLASSES)[number];

export const ASSET_STATUSES = ["DRAFT", "IN_USE", "DISPOSED"] as const;
export type AssetStatus = (typeof ASSET_STATUSES)[number];

export const MOVEMENT_TYPES = [
  "TRANSFER",
  "ADJUST",
  "DISPOSAL",
  "LOSS",
] as const;
export type MovementType = (typeof MOVEMENT_TYPES)[number];

export const COUNT_RESULTS = ["FOUND", "DAMAGED", "MISSING"] as const;
export type CountResult = (typeof COUNT_RESULTS)[number];

/** Sổ: 1 có hóa đơn, 0 không hóa đơn. */
export type InvoiceFlag = 0 | 1;

export interface FixedAsset {
  id: string;
  assetCode: string;
  name: string;
  assetClass: AssetClass;
  categoryId: string | null;
  categoryName: string | null;
  branchId: string;
  branchName: string | null;
  invoiceFlag: InvoiceFlag;
  status: AssetStatus;
  sourceType: "PURCHASE" | "OPENING";
  orderId: string | null;
  orderNo: string | null;
  supplierName: string | null;
  originalCost: number;
  accumulated: number;
  remaining: number;
  monthlyAmount: number;
  months: number | null;
  chargedMonths: number;
  chargedThrough: string | null;
  inUseDate: string | null;
  startPeriod: string | null;
  expenseAccountId: string | null;
  holderName: string | null;
  location: string | null;
  serialNo: string | null;
  note: string | null;
  createdAt: string;
}

export interface AssetAllocation {
  branchId: string;
  branchName?: string | null;
  expenseAccountId?: string | null;
  percent: number;
}

export interface AssetCharge {
  period: string;
  amount: number;
  accumulatedAfter: number;
}

export interface AssetEvent {
  id: string;
  eventType: string;
  eventDate: string;
  note: string | null;
  actorEmail: string | null;
  createdAt: string;
}

export interface FixedAssetDetail extends FixedAsset {
  allocations: AssetAllocation[];
  charges: AssetCharge[];
  events: AssetEvent[];
  warnings: string[];
}

export interface AssetCategory {
  id: string;
  code: string;
  name: string;
  assetClass: AssetClass;
  defaultMonths: number;
  thresholdAmount: number;
  accumulatedAccountId: string | null;
  expenseAccountId: string | null;
  note: string | null;
  isActive: boolean;
}

/** Phần mô tả của thẻ, sửa được khi chưa thanh lý. */
export interface AssetDescription {
  name: string;
  holderName: string | null;
  location: string | null;
  serialNo: string | null;
  note: string | null;
  expenseAccountId?: string;
  allocations: AssetAllocation[];
}

export interface PutInUsePayload extends AssetDescription {
  inUseDate: string;
  categoryId: string;
  months: number;
}

export interface OpeningPayload {
  name: string;
  assetCode: string | null;
  categoryId: string;
  branchId?: string;
  invoiceFlag: InvoiceFlag;
  originalCost: number;
  months: number;
  openingMonths: number;
  openingAccumulated: number;
  inUseDate: string;
  holderName: string | null;
  location: string | null;
}

export interface OpeningImportPreview {
  validCount: number;
  errorCount: number;
  errors: { row: number; column?: string; message: string }[];
  rows: Record<string, unknown>[];
  result?: { created: number };
}

export interface MovementPayload {
  movementType: MovementType;
  movementDate: string;
  reason: string;
  toBranchId?: string;
  holderName?: string | null;
  location?: string | null;
  delta?: number;
  months?: number;
  offsetAccountId?: string | null;
}

export interface AssetMovement {
  id: string;
  movementNo: string;
  movementType: MovementType;
  movementDate: string;
  assetId: string;
  assetCode: string;
  assetName: string;
  branchName: string | null;
  toBranchName: string | null;
  originalCost: number;
  accumulated: number;
  delta: number;
  reason: string;
  status: "POSTED" | "CANCELLED";
  cancelReason: string | null;
}

export type RunState = "POSTED" | "READY" | "BLOCKED" | "EMPTY";

export interface RunBranch {
  branchId: string;
  branchName: string;
  state: RunState;
  runId: string | null;
  postedAt: string | null;
  totalAmount: number;
  assetCount: number;
  draftCount: number;
  blockedBy: string[];
}

export interface RunLine {
  assetId: string;
  assetCode: string;
  name: string;
  assetClass: AssetClass;
  branchId: string;
  invoiceFlag: InvoiceFlag;
  originalCost: number;
  amount: number;
  accumulatedAfter: number;
  remainingAfter: number;
  splits: {
    branchId: string;
    branchName: string | null;
    expenseAccountId: string;
    amount: number;
  }[];
}

export interface RunPreview {
  period: string;
  totalAmount: number;
  branches: RunBranch[];
  lines: RunLine[];
}

export interface AssetFlow {
  cost: number;
  accumulated: number;
}

export interface AssetReportRow {
  branchId: string;
  branchName: string | null;
  assetClass: AssetClass;
  invoiceFlag: InvoiceFlag;
  opening: AssetFlow;
  increase: AssetFlow;
  transferIn: AssetFlow;
  transferOut: AssetFlow;
  adjust: AssetFlow;
  decrease: AssetFlow;
  charge: number;
  closing: AssetFlow;
}

export interface LedgerCheckRow {
  account: string;
  branchId: string;
  branchName: string | null;
  invoiceFlag: InvoiceFlag;
  register: number;
  posted: number;
  pending: number;
  difference: number;
}

export interface AssetExpenseRow {
  period: string;
  branchId: string;
  branchName: string | null;
  assetClass: AssetClass;
  amount: number;
}

export interface AssetReport {
  rows: AssetReportRow[];
  expenses: AssetExpenseRow[];
  ledger: LedgerCheckRow[];
}

export interface AssetCount {
  id: string;
  countNo: string;
  countDate: string;
  branchName: string | null;
  status: "DRAFT" | "CLOSED";
  note: string | null;
  total: number;
  counted: number;
  missing: number;
  damaged: number;
}

export interface AssetCountLine {
  id: string;
  assetId: string;
  assetCode: string;
  assetName: string;
  assetStatus: AssetStatus;
  holderName: string | null;
  location: string | null;
  remaining: number;
  result: CountResult | null;
  note: string | null;
}

export interface AssetCountDetail extends AssetCount {
  lines: AssetCountLine[];
}
