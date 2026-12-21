import type { InvoiceAdjustedLines } from "../../../domain/invoiceAdjustment.types";
import type { InvoiceLineItem } from "../../../domain/invoice.types";
import { toSignedLineAmounts } from "../../../domain/rules/invoiceAmount.rule";
import { formatSignedAmount } from "../../../domain/rules/invoiceDebt.rule";
import {
  formatInvoiceLineNumber,
  isInvoiceNoteLine,
} from "./invoiceItems.rule";
import type { InvoiceItemColumn } from "./InvoiceItemsSection.columns";

const K = "v2.invoices.items.adjusted";

const signed = (value: number | undefined) =>
  value ? formatSignedAmount(value, 4) : "—";

/**
 * Bốn cột thêm vào bảng dòng hàng của hóa đơn gốc đã có điều chỉnh. Dòng không bị điều chỉnh giữ nguyên số
 * của nó; điều chỉnh đơn giá chỉ đổi tiền, không đổi số lượng (server đã tách sẵn).
 */
export function buildAdjustedItemColumns({
  lines,
}: InvoiceAdjustedLines): InvoiceItemColumn[] {
  const byId = new Map(lines.map((line) => [line.lineId, line]));
  const column = (
    id: string,
    key: string,
    fallback: string,
    width: number,
    read: (item: InvoiceLineItem) => string,
  ): InvoiceItemColumn => ({
    id,
    headerKey: `${K}.${key}`,
    titleKey: `${K}.${key}Full`,
    fallback,
    layout: { width, align: "right" },
    render: (item) => (isInvoiceNoteLine(item) ? "—" : read(item)),
  });

  return [
    column("adjustedQuantity", "quantity", "± SL", 56, (item) =>
      signed(byId.get(item.id)?.adjustment.quantity),
    ),
    column("effectiveQuantity", "effectiveQuantity", "SL sau ĐC", 76, (item) =>
      formatInvoiceLineNumber(
        byId.get(item.id)?.effective.quantity ?? item.quantity,
      ),
    ),
    column("adjustedAmount", "amount", "± Tiền", 100, (item) =>
      signed(byId.get(item.id)?.adjustment.totalAmount),
    ),
    column("effectiveAmount", "effectiveAmount", "Tiền sau ĐC", 104, (item) =>
      formatInvoiceLineNumber(
        byId.get(item.id)?.effective.totalAmount ??
          toSignedLineAmounts(item).totalAmount,
      ),
    ),
  ];
}
