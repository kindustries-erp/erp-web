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
}

export interface ChartAccountFormValue {
  accountCode: string;
  accountName: string;
  accountType: string;
  /** `null` là không có tài khoản mẹ */
  parentId: string | null;
  description: string;
  isActive: boolean;
}

export const emptyChartAccountForm = (): ChartAccountFormValue => ({
  accountCode: "",
  accountName: "",
  accountType: "",
  parentId: null,
  description: "",
  isActive: true,
});
