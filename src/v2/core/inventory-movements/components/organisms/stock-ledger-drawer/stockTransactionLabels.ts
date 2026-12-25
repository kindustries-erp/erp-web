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

/** Chuyển ngăn hóa đơn cùng một kho: dòng thẻ kho là điều chỉnh nhưng tên theo việc kế toán đã làm; không có phiếu để mở */
const BUCKET_MOVE_LABELS: Record<string, string> = {
  GARAGE_RECEIPT_NO_INVOICE: "Chốt không có hóa đơn",
  GARAGE_INVOICE_OFFSET: "Bù hóa đơn thay thế",
};

export const isBucketMoveDocument = (documentType?: string): boolean =>
  Boolean(documentType && documentType in BUCKET_MOVE_LABELS);

/** Tên nghiệp vụ của một dòng thẻ kho; dùng trên bảng và file Excel */
export const stockTransactionLabel = (
  t: Translate,
  type: string,
  documentType?: string,
): string =>
  documentType && isBucketMoveDocument(documentType) && type === "ADJUSTMENT"
    ? t(
        `v2.inventoryMovements.ledger.documentTypes.${documentType}`,
        BUCKET_MOVE_LABELS[documentType],
      )
    : t(
        `v2.inventoryMovements.ledger.types.${type}`,
        TRANSACTION_TYPE_LABELS[type] ?? type,
      );
