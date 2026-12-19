import * as React from "react";
import {
  DrawerSection,
  V2DrawerRowList,
  V2Text,
  type DrawerRowConfig,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../locales/invoices.locale";
import type { InvoiceRow } from "../../../domain/invoice.types";
import { formatInvoiceMoney } from "../../../domain/invoiceLookup.rule";
import { isCountedInvoice } from "../../../domain/rules/invoiceAmount.rule";
import { isOriginalInvoiceUnknown } from "../../../domain/rules/invoiceRelation.rule";
import {
  InvoiceRelationLine,
  InvoiceUnknownOriginal,
} from "../../molecules/invoice-relation-line";

const K = "v2.invoices.relation";

export interface InvoiceRelatedSectionProps {
  invoice: InvoiceRow;
  onOpenInvoice?: (id: string) => void;
}

/**
 * Khối "Hóa đơn liên quan" ở cột phải: hóa đơn gốc, thay thế, điều chỉnh. Hóa đơn bị điều chỉnh
 * có thêm giá trị gốc và giá trị sau cùng. Hóa đơn thường không có liên kết thì không hiện.
 */
export const InvoiceRelatedSection: React.FC<InvoiceRelatedSectionProps> = ({
  invoice,
  onOpenInvoice,
}) => {
  const { t } = useV2Translation();
  const relations = invoice.relations ?? [];
  const unknown = isOriginalInvoiceUnknown(invoice);
  const counted = isCountedInvoice(invoice);
  if (relations.length === 0 && !unknown && counted) return null;

  const adjusted = invoice.adjustedTotalAmount;
  const rows: DrawerRowConfig[] =
    adjusted == null
      ? []
      : [
          {
            key: "original",
            label: t(`${K}.originalAmount`, "Giá trị gốc"),
            value: formatInvoiceMoney(invoice.totalAmount ?? invoice.total),
          },
          {
            key: "final",
            label: t(`${K}.finalAmount`, "Sau điều chỉnh"),
            value: formatInvoiceMoney(adjusted),
          },
        ];

  return (
    <DrawerSection
      title={t(`${K}.title`, "Hóa đơn liên quan")}
      count={relations.length || undefined}
    >
      <div className="flex flex-col gap-2">
        {!counted && (
          <V2Text variant="body-sm" color="muted">
            {t(
              `${K}.notCounted`,
              "Hóa đơn bị thay thế hoặc đã hủy, không tính vào tổng.",
            )}
          </V2Text>
        )}
        {unknown && <InvoiceUnknownOriginal />}
        {relations.map((relation) => (
          <InvoiceRelationLine
            key={`${relation.role}-${relation.id ?? relation.invoiceNo}`}
            relation={relation}
            onOpen={onOpenInvoice}
          />
        ))}
        {rows.length > 0 && <V2DrawerRowList rows={rows} />}
      </div>
    </DrawerSection>
  );
};
InvoiceRelatedSection.displayName = "InvoiceRelatedSection";
