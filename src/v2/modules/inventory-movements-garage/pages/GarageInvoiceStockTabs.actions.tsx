import { Ban, Link2, PackageCheck, Undo2 } from "lucide-react";
import type { V2RowActionGroup } from "@/v2/shared/types/v2-table";
import {
  canMatchReceipt,
  type InvoiceItemLinkRow,
} from "@/v2/core/inventory-movements";

type Translate = (key: string, fallback?: string) => string;

/** Việc đang chờ xác nhận ở tab ghép dòng hóa đơn */
export type InvoiceLinkConfirm =
  | { kind: "ignore" | "reset"; row: InvoiceItemLinkRow }
  | { kind: "rescan" };

const P = "v2.inventoryMovements.invoiceStock.actions";

/** Menu dòng: ghép mã luôn có; bỏ qua ẩn với dòng đã bỏ qua; đưa về chờ ghép ẩn với dòng đang chờ; chọn phiếu nhập chỉ với dòng mua đã ghép mã */
export function buildInvoiceLinkRowActions(
  t: Translate,
  row: InvoiceItemLinkRow,
  onMatch: (row: InvoiceItemLinkRow) => void,
  onConfirm: (confirm: InvoiceLinkConfirm) => void,
  onReceipt?: (row: InvoiceItemLinkRow) => void,
): V2RowActionGroup[] {
  const items: V2RowActionGroup["items"] = [
    {
      label: t(`${P}.match`, "Ghép mã hàng"),
      icon: <Link2 className="h-3.5 w-3.5" />,
      onClick: () => onMatch(row),
    },
  ];
  if (onReceipt && canMatchReceipt(row))
    items.push({
      label: t("v2.receiptInvoices.pick.invoiceItem", "Chọn phiếu nhập"),
      icon: <PackageCheck className="h-3.5 w-3.5" />,
      onClick: () => onReceipt(row),
    });
  if (row.status !== "IGNORED")
    items.push({
      label: t(`${P}.ignore`, "Bỏ qua dòng"),
      icon: <Ban className="h-3.5 w-3.5" />,
      variant: "danger",
      onClick: () => onConfirm({ kind: "ignore", row }),
    });
  if (row.status !== "PENDING")
    items.push({
      label: t(`${P}.reset`, "Đưa về chờ ghép"),
      icon: <Undo2 className="h-3.5 w-3.5" />,
      onClick: () => onConfirm({ kind: "reset", row }),
    });
  return [{ items }];
}
