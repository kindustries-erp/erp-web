import * as React from "react";
import {
  DrawerSection,
  V2AlertBanner,
  V2Button,
  V2DrawerLinesTable,
  V2Loading,
  type V2DrawerLinesColumn,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../locales/invoices.locale";
import {
  countComputedFields,
  invoiceLinesDifference,
} from "../../../domain/rules/invoiceAmount.rule";
import type { InvoiceLineItem } from "../../../domain/invoice.types";
import { INVOICE_ITEM_COLUMNS } from "./InvoiceItemsSection.columns";
import type { InvoiceItemsSectionProps } from "./InvoiceItemsSection.type";
import { InvoiceItemsNotes } from "./InvoiceItemsNotes";
import { formatInvoiceLineNumber } from "./invoiceItems.rule";

const K = "v2.invoices.items";
const COLUMN_BY_ID = new Map(INVOICE_ITEM_COLUMNS.map((col) => [col.id, col]));

/**
 * Bảng kê dòng hàng (chỉ xem). Dòng Tổng cộng lấy từ đầu hóa đơn, không cộng từ các dòng:
 * dòng hàng có thể thiếu số gốc nên phải tự tính; lệch tổng thì có ghi chú dưới bảng.
 */
export const InvoiceItemsSection: React.FC<InvoiceItemsSectionProps> = ({
  invoice,
  state,
}) => {
  const { t } = useV2Translation();
  const { items, loading, error, onRetry } = state;
  const title = t(`${K}.title`, "Bảng kê chi tiết hàng hóa & dịch vụ");

  if (!items) {
    return (
      <DrawerSection title={title}>
        {loading ? (
          <V2Loading
            className="py-6"
            aria-label={t(`${K}.loading`, "Đang tải dòng hàng")}
            text={t(`${K}.loading`, "Đang tải dòng hàng")}
          />
        ) : (
          <V2AlertBanner className="flex items-center justify-between gap-3">
            {error || t(`${K}.loadFailed`, "Không tải được dòng hàng")}
            {onRetry && (
              <V2Button variant="outline" size="sm" onClick={onRetry}>
                {t(`${K}.retry`, "Thử lại")}
              </V2Button>
            )}
          </V2AlertBanner>
        )}
      </DrawerSection>
    );
  }

  const columns: V2DrawerLinesColumn[] = INVOICE_ITEM_COLUMNS.map((col) => ({
    id: col.id,
    header: t(col.headerKey, col.fallback),
    headerTitle: col.titleKey ? t(col.titleKey, col.fallback) : undefined,
    ...col.layout,
  }));
  const invoiceTotal = invoice.totalAmount ?? invoice.total;
  const difference = invoiceLinesDifference(items, invoiceTotal);
  const computedCount = countComputedFields(items);

  return (
    <DrawerSection title={title} count={items.length}>
      <V2DrawerLinesTable<InvoiceLineItem>
        ariaLabel={title}
        columns={columns}
        rows={items}
        getRowKey={(item) => item.id}
        renderCell={(column, item, index) =>
          COLUMN_BY_ID.get(column.id)?.render(item, index, t) ?? null
        }
        footerLabel={t(`${K}.total`, "Tổng cộng")}
        footerOffsetCols={1}
        footerCells={{
          discount: formatInvoiceLineNumber(invoice.discountAmount ?? 0),
          vatAmount: formatInvoiceLineNumber(invoice.vatAmount ?? invoice.vat),
          preVatAmount: formatInvoiceLineNumber(
            invoice.preVatAmount ?? invoice.preVat,
          ),
          totalAmount: formatInvoiceLineNumber(invoiceTotal),
        }}
        emptyLabel={t(`${K}.empty`, "Hóa đơn chưa có dòng hàng")}
      />
      <InvoiceItemsNotes
        computedCount={computedCount}
        difference={difference}
      />
    </DrawerSection>
  );
};
