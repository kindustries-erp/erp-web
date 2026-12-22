/** Chế độ xem hệ thống: cột hiển thị cho từng view. */
export const chartAccountsViewVisibility = {
  overview: {
    accountCode: true,
    accountName: true,
    accountType: true,
    parentAccount: true,
    branchId: false,
    invoiceFlag: false,
    splitState: true,
    description: false,
    isActive: true,
    createdAt: false,
  },
  all: {
    accountCode: true,
    accountName: true,
    accountType: true,
    parentAccount: true,
    branchId: true,
    invoiceFlag: true,
    splitState: true,
    description: true,
    isActive: true,
    createdAt: true,
  },
} as const;
