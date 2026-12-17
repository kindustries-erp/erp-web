/** Chế độ xem hệ thống: cột hiển thị cho từng view. */
export const chartAccountsViewVisibility = {
  overview: {
    accountCode: true,
    accountName: true,
    accountType: true,
    parentAccount: true,
    description: false,
    isActive: true,
    createdAt: false,
  },
  all: {
    accountCode: true,
    accountName: true,
    accountType: true,
    parentAccount: true,
    description: true,
    isActive: true,
    createdAt: true,
  },
} as const;
