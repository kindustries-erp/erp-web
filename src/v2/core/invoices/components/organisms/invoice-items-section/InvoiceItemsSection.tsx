import * as React from "react";
import {
  DrawerSection,
  V2AlertBanner,
  V2Button,
  V2DrawerLinesTable,
  V2DrawerRowList,
  V2Loading,
  type DrawerRowConfig,
  type V2DrawerLinesColumn,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../locales/invoices.locale";
import { formatInvoiceMoney } from "../../../domain/invoiceLookup.rule";
import type { InvoiceLineItem } from "../../../domain/invoice.types";
import { INVOICE_ITEM_COLUMNS } from "./InvoiceItemsSection.columns";
import type { InvoiceItemsSectionProps } from "./InvoiceItemsSection.type";
import { hasInvoiceLineDiscount } from "./invoiceItems.rule";

const K = "v2.invoices.items";
const C = "v2.invoices.columns";

/**
 * Tab "Dòng hàng" (chỉ xem). Phần tổng lấy từ đầu hóa đơn, không cộng từ các dòng:
 * nhiều dòng Cổng trả không kèm tiền thuế nên cộng lại sẽ lệch tổng.
 */
export const InvoiceItemsSection: React.FC<InvoiceItemsSectionProps> = ({
  invoice,
  state,
}) => {
  const { t } = useV2Translation();
  const { items, loading, error, onRetry } = state;
  const title = t(`${K}.title`, "Dòng hàng");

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

  const visible = INVOICE_ITEM_COLUMNS.filter(
    (col) => col.id !== "discount" || hasInvoiceLineDiscount(items),
  );
  const columns: V2DrawerLinesColumn[] = visible.map((col) => ({
    id: col.id,
    header: t(col.headerKey, col.fallback),
    headerTitle: col.titleKey ? t(col.titleKey, col.fallback) : undefined,
    ...col.layout,
  }));

  const discount = invoice.discountAmount ?? 0;
  const totals: DrawerRowConfig[] = [
    {
      key: "preVat",
      label: t(`${C}.preVatAmount`, "Tiền trước thuế"),
      value: formatInvoiceMoney(invoice.preVatAmount ?? invoice.preVat),
    },
    ...(discount
      ? [
          {
            key: "discount",
            label: t(`${K}.discount`, "Chiết khấu"),
            value: formatInvoiceMoney(discount),
          },
        ]
      : []),
    {
      key: "vat",
      label: t(`${C}.vatAmount`, "Tiền thuế"),
      value: formatInvoiceMoney(invoice.vatAmount ?? invoice.vat),
    },
    {
      key: "total",
      label: t(`${C}.totalAmount`, "Tổng tiền"),
      value: formatInvoiceMoney(invoice.totalAmount ?? invoice.total),
    },
  ];

  return (
    <>
      <DrawerSection title={title} count={items.length}>
        <V2DrawerLinesTable<InvoiceLineItem>
          ariaLabel={title}
          columns={columns}
          rows={items}
          getRowKey={(item) => item.id}
          renderCell={(column, item, index) =>
            visible
              .find((col) => col.id === column.id)
              ?.render(item, index, t) ?? null
          }
          emptyLabel={t(`${K}.empty`, "Hóa đơn chưa có dòng hàng")}
        />
      </DrawerSection>
      <DrawerSection title={t(`${K}.totalsTitle`, "Tổng hóa đơn")}>
        <V2DrawerRowList rows={totals} />
      </DrawerSection>
    </>
  );
};
