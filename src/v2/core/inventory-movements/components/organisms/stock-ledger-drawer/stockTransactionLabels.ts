type Translate = (key: string, fallback?: string) => string;

const TRANSACTION_TYPE_LABELS: Record<string, string> = {
  RECEIPT: "Nhập kho",
  PURCHASE_RECEIPT: "Nhập mua hàng",
  OTHER_RECEIPT: "Nhập khác",
  RECEIPT_CANCEL: "Hủy nhập kho",
  ISSUE: "Xuất kho",
  ISSUE_CANCEL: "Hủy xuất kho",
  ADJUSTMENT: "Điều chỉnh",
  ADJUSTMENT_CANCEL: "Hủy điều chỉnh",
  INVENTORY_COUNT: "Kiểm kê kho",
  TRANSFER: "Chuyển kho",
  TRANSFER_CANCEL: "Hủy chuyển kho",
  TRANSFER_BRANCH: "Chuyển chi nhánh",
  TRANSFER_BRANCH_CANCEL: "Hủy chuyển chi nhánh",
};

/** Tên nghiệp vụ của một dòng thẻ kho; dùng trên bảng và file Excel */
export const stockTransactionLabel = (t: Translate, type: string): string =>
  t(
    `v2.inventoryMovements.ledger.types.${type}`,
    TRANSACTION_TYPE_LABELS[type] ?? type,
  );
