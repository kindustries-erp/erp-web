/** Khớp `ACCOUNT_TYPES` của API */
export enum ChartAccountType {
  ASSET = "ASSET",
  LIABILITY = "LIABILITY",
  EQUITY = "EQUITY",
  REVENUE = "REVENUE",
  EXPENSE = "EXPENSE",
  OTHER = "OTHER",
}

export const CHART_ACCOUNT_TYPES = Object.values(ChartAccountType);

export interface ChartAccountParent {
  id: string;
  code: string;
  name: string;
}

export interface ChartAccount {
  id: string;
  accountCode: string;
  accountName: string;
  accountType: string;
  parentId?: string | null;
  parent?: ChartAccountParent | null;
  description?: string | null;
  isActive: boolean;
  /** Đã bật tách theo chi nhánh và hóa đơn */
  isSplit?: boolean;
  /** `false`: đã có tài khoản con, không hạch toán thẳng */
  isPostable?: boolean;
  /** Tài khoản gốc của tài khoản con `<gốc><XX><Y>`; null với tài khoản thường */
  baseAccountId?: string | null;
  branchId?: string | null;
  /** 1 có hóa đơn, 0 không hóa đơn; null với tài khoản thường */
  invoiceFlag?: number | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

/** Một dòng chọn tài khoản (danh sách đầy đủ, không phân trang) */
export interface ChartAccountOption {
  id: string;
  accountCode: string;
  accountName: string;
  accountType: string;
  parentId: string | null;
  isActive: boolean;
  isSplit?: boolean;
  isPostable?: boolean;
  baseAccountId?: string | null;
  branchId?: string | null;
  invoiceFlag?: number | null;
}

/** Cờ hóa đơn của tài khoản con (phần `Y` của mã) */
export enum ChartAccountInvoiceFlag {
  WITHOUT_INVOICE = 0,
  WITH_INVOICE = 1,
}

export const CHART_ACCOUNT_INVOICE_FLAGS = [
  ChartAccountInvoiceFlag.WITH_INVOICE,
  ChartAccountInvoiceFlag.WITHOUT_INVOICE,
];

/** Kết quả `POST :id/generate-children` */
export interface ChartAccountGenerateResult {
  items: ChartAccount[];
  created: number;
  skippedExisting: number;
}

export interface ChartAccountFormValue {
  accountCode: string;
  accountName: string;
  accountType: string;
  /** `null` là không có tài khoản mẹ */
  parentId: string | null;
  description: string;
  isActive: boolean;
  /** Bật tách theo chi nhánh và hóa đơn */
  isSplit: boolean;
}

export const emptyChartAccountForm = (): ChartAccountFormValue => ({
  accountCode: "",
  accountName: "",
  accountType: "",
  parentId: null,
  description: "",
  isActive: true,
  isSplit: false,
});
