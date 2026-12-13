import * as React from "react";
import {
  CashflowInvoiceLinks,
  CashflowInvoiceSuggestions,
} from "@/v2/core/cashflow-vouchers";
import { V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { CashflowManagementDetail } from "../../api/dtos/cashflowManagement.dto";
import { useCashflowInvoiceSuggestionsQuery } from "../../api/queries/useCashflowManagementQueries";
import { useCashflowInvoiceActions } from "./useCashflowInvoiceActions";

export interface CashflowDrawerInvoicesProps {
  record: CashflowManagementDetail;
  canUpdate: boolean;
  canReadInvoices: boolean;
}

/**
 * Liên kết tra cứu của một dòng tiền: đã gắn, tìm và gợi ý. Không trừ công nợ.
 * Có quyền xem hóa đơn thì dòng cấn trừ nằm ở mục Cấn trừ, không lặp lại ở đây.
 */
export const CashflowDrawerInvoices: React.FC<CashflowDrawerInvoicesProps> = ({
  record,
  canUpdate,
  canReadInvoices,
}) => {
  const { t } = useV2Translation();
  const [search, setSearch] = React.useState("");
  const term = search.trim();
  const canEdit = canUpdate && canReadInvoices;
  const suggestions = useCashflowInvoiceSuggestionsQuery(
    record.id,
    canEdit,
    term,
  );
  const actions = useCashflowInvoiceActions(record.id);
  const links = canReadInvoices
    ? record.linkedInvoices.filter((i) => i.kind === "LINK")
    : record.linkedInvoices;
  const netted = record.linkedInvoices.length - links.length;

  return (
    <div className="flex flex-col gap-3">
      <CashflowInvoiceLinks
        invoices={links}
        canUpdate={canEdit}
        showKind={!canReadInvoices}
        unlinking={actions.unlinking}
        onUnlink={(invoiceId) => void actions.unlink(invoiceId)}
      />
      {netted > 0 && (
        <V2Text as="p" color="muted">
          {t("v2.cashflowManagement.links.netted", { count: netted })}
        </V2Text>
      )}
      {canEdit && (
        <CashflowInvoiceSuggestions
          search={search}
          onSearchChange={setSearch}
          suggestions={suggestions.data ?? []}
          loading={suggestions.isLoading}
          linking={actions.linking}
          onLink={(invoiceId) =>
            void actions.link(invoiceId, term ? "MANUAL" : "SUGGESTION")
          }
        />
      )}
    </div>
  );
};
CashflowDrawerInvoices.displayName = "CashflowDrawerInvoices";
