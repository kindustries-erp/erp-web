import * as React from "react";
import { Link2 } from "lucide-react";
import { DrawerSection, V2Button, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../locales/invoices.locale";
import { isCountedInvoice } from "../../../domain/rules/invoiceAmount.rule";
import {
  isAdjustmentUnmatched,
  matchedOriginalOf,
} from "../../../domain/rules/invoiceDebt.rule";
import { isOriginalInvoiceUnknown } from "../../../domain/rules/invoiceRelation.rule";
import { InvoiceUnknownOriginal } from "../../molecules/invoice-relation-line";
import type { InvoiceRelatedSectionProps } from "./InvoiceRelatedSection.type";
import { quickMatchOf } from "./invoiceRelatedSection.rule";
import { InvoiceRelationItem } from "./InvoiceRelationItem";

const K = "v2.invoices.relation";

/**
 * Khối "Hóa đơn liên quan" ở cột phải: hóa đơn gốc, thay thế, điều chỉnh, kèm ghép và bỏ ghép.
 * Hóa đơn thường không có liên kết thì không hiện.
 */
export const InvoiceRelatedSection: React.FC<InvoiceRelatedSectionProps> = ({
  invoice,
  onOpenInvoice,
  matching,
}) => {
  const { t } = useV2Translation();
  const relations = invoice.relations ?? [];
  const unknown = isOriginalInvoiceUnknown(invoice);
  const counted = isCountedInvoice(invoice);
  const unmatched = isAdjustmentUnmatched(invoice);
  if (relations.length === 0 && !unknown && counted && !unmatched) return null;

  const original = matchedOriginalOf(invoice);
  const canPick =
    matching && unmatched && !relations.some((r) => quickMatchOf(invoice, r));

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
        {original && (
          <V2Text variant="body-sm" color="muted">
            {t(`${K}.countedInOriginalHint`, { no: original.invoiceNo })}
          </V2Text>
        )}
        {unmatched && (
          <V2Text variant="body-sm" className="text-warning">
            {t(`${K}.waitingMatchHint`)}
          </V2Text>
        )}
        {unknown && <InvoiceUnknownOriginal />}
        {relations.map((relation) => (
          <InvoiceRelationItem
            key={`${relation.role}-${relation.id ?? relation.invoiceNo}`}
            invoice={invoice}
            relation={relation}
            onOpenInvoice={onOpenInvoice}
            matching={matching}
          />
        ))}
        {canPick && (
          <V2Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-11 self-start sm:min-h-0"
            disabled={matching.busy}
            onClick={matching.onOpenMatching}
          >
            <Link2 className="h-4 w-4" aria-hidden />
            {t(`${K}.match`, "Ghép vào HĐ gốc")}
          </V2Button>
        )}
      </div>
    </DrawerSection>
  );
};
InvoiceRelatedSection.displayName = "InvoiceRelatedSection";
