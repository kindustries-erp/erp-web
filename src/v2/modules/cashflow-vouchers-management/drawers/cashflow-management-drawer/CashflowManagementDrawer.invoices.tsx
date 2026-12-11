import * as React from "react";
import {
  CashflowInvoiceLinks,
  CashflowInvoiceSuggestions,
} from "@/v2/core/cashflow-vouchers";
import { V2InvoiceSelectionModal } from "@/v2/core/invoices";
import { V2Button, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { CashflowManagementDetail } from "../../api/dtos/cashflowManagement.dto";
import { useCashflowInvoiceSuggestionsQuery } from "../../api/queries/useCashflowManagementQueries";
import { useCashflowInvoiceActions } from "./useCashflowInvoiceActions";

export interface CashflowDrawerInvoicesProps {
  record: CashflowManagementDetail;
  canUpdate: boolean;
}

/** Hóa đơn của một dòng tiền: đã gắn, gợi ý và chọn tay. Chỉ để tra cứu, không cấn trừ công nợ. */
export const CashflowDrawerInvoices: React.FC<CashflowDrawerInvoicesProps> = ({
  record,
  canUpdate,
}) => {
  const { t } = useV2Translation();
  const [picking, setPicking] = React.useState(false);
  const suggestions = useCashflowInvoiceSuggestionsQuery(record.id, canUpdate);
  const actions = useCashflowInvoiceActions(record.id);
  const k = (key: string) => t(`v2.cashflowVouchers.invoiceLinks.${key}`);

  return (
    <div className="flex flex-col gap-3">
      <CashflowInvoiceLinks
        invoices={record.linkedInvoices}
        canUpdate={canUpdate}
        unlinking={actions.unlinking}
        onUnlink={(invoiceId) => void actions.unlink(invoiceId)}
      />
      {canUpdate && (
        <>
          <V2Text as="p" weight="medium">
            {k("suggestions")}
          </V2Text>
          <CashflowInvoiceSuggestions
            suggestions={suggestions.data ?? []}
            loading={suggestions.isLoading}
            linking={actions.linking}
            onLink={(invoiceId) => void actions.link(invoiceId, "SUGGESTION")}
          />
          <V2Button
            variant="outline"
            className="self-start"
            disabled={actions.linking}
            onClick={() => setPicking(true)}
          >
            {k("pick")}
          </V2Button>
          {picking && (
            <V2InvoiceSelectionModal
              open
              onClose={() => setPicking(false)}
              existingInvoiceIds={record.linkedInvoices.map((i) => i.invoiceId)}
              onSelect={(invoice) => void actions.link(invoice.id, "MANUAL")}
            />
          )}
        </>
      )}
    </div>
  );
};
CashflowDrawerInvoices.displayName = "CashflowDrawerInvoices";
