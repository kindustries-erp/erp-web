import type { InvoiceItemLinkStatus } from "../../../domain/invoiceStock";

type Translate = (key: string, fallback?: string) => string;

/** Màu nhãn theo trạng thái ghép */
export const INVOICE_ITEM_LINK_STATUS_VARIANT = {
  PENDING: "outline",
  MATCHED: "secondary",
  POSTED: "success",
  SHORT: "warning",
  IGNORED: "secondary",
} as const;

const STATUS_FALLBACK: Record<InvoiceItemLinkStatus, string> = {
  PENDING: "Chờ ghép",
  MATCHED: "Đã ghép, chưa ghi sổ",
  POSTED: "Đã ghi sổ",
  SHORT: "Thiếu tồn hóa đơn",
  IGNORED: "Bỏ qua",
};

export const invoiceItemLinkStatusLabel = (
  t: Translate,
  status: InvoiceItemLinkStatus,
) =>
  t(
    `v2.inventoryMovements.invoiceStock.status.${status}`,
    STATUS_FALLBACK[status] ?? status,
  );

export const invoiceDirectionLabel = (t: Translate, direction: string) =>
  direction === "IN"
    ? t("v2.inventoryMovements.invoiceStock.direction.IN", "Mua vào")
    : t("v2.inventoryMovements.invoiceStock.direction.OUT", "Bán ra");

/** Lựa chọn lọc tĩnh của bảng dòng hóa đơn theo cột; cột khác trả rỗng */
export function invoiceItemLinkFilterOptions(t: Translate, columnKey: string) {
  if (columnKey === "status")
    return (Object.keys(STATUS_FALLBACK) as InvoiceItemLinkStatus[]).map(
      (value) => ({ value, label: invoiceItemLinkStatusLabel(t, value) }),
    );
  if (columnKey === "direction")
    return ["IN", "OUT"].map((value) => ({
      value,
      label: invoiceDirectionLabel(t, value),
    }));
  if (columnKey === "substitute")
    return [
      {
        value: "1",
        label: t(
          "v2.inventoryMovements.invoiceStock.substitute.yes",
          "Thay cho hàng khác",
        ),
      },
      {
        value: "0",
        label: t(
          "v2.inventoryMovements.invoiceStock.substitute.no",
          "Đúng hàng trên hóa đơn",
        ),
      },
    ];
  return [];
}
