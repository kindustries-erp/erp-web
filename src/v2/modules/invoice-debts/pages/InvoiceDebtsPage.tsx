import * as React from "react";
import { Scale } from "lucide-react";
import { V2PermissionGate } from "@/v2/shared/components/organisms/v2-permission-gate";
import { V2ModulePage } from "@/v2/shared/components/templates/v2-module-page";
import type { V2ModuleTab } from "@/v2/shared/components/templates/v2-module-page/V2ModulePage.type";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { invoiceDebtsV2Api } from "../api/invoiceDebtsApi";
import { useInvoiceDebtsQuery } from "../api/queries/useInvoiceDebtsQuery";
import type { InvoiceDebt } from "../domain/entities/invoiceDebt";
import { PartnerDebtDrawer } from "../drawers/partner-debt-drawer";
import { INVOICE_DEBT_TABS, useInvoiceDebtsPage } from "./useInvoiceDebtsPage";
import "../invoiceDebts.locale";

const K = "v2.invoiceDebts";

function InvoiceDebtsContent() {
  const state = useInvoiceDebtsPage();
  const { t } = state;

  const tabs = React.useMemo<V2ModuleTab<InvoiceDebt>[]>(
    () =>
      INVOICE_DEBT_TABS.map(({ key, partnerType }) => ({
        key,
        label:
          partnerType === "CUSTOMER"
            ? t(`${K}.tabs.receivable`, "Phải thu")
            : t(`${K}.tabs.payable`, "Phải trả"),
        kind: "list" as const,
        table: {
          tableId: `erp-invoice-debts-v2-${key}`,
          columns: state.columns[partnerType],
          getRowKey: (row: InvoiceDebt) => row.id,
          mode: "server" as const,
          fetchOptions: (params) =>
            invoiceDebtsV2Api.options(params, partnerType),
          preferencesStorage: v2ColumnPreferencesStorage,
          viewPresetStorage: v2ViewPresetStorage,
          emptyLabel: t(`${K}.empty`, "Không có dữ liệu"),
          toolbar: {
            search: {
              placeholder: t(`${K}.search`, "Tìm theo tên hoặc mã số thuế"),
            },
            filterPanel: {},
            enableFullscreen: true,
          },
        },
        useData: (query) =>
          useInvoiceDebtsQuery(query, partnerType, state.onListError),
      })),
    [state.columns, state.onListError, t],
  );

  return (
    <V2ModulePage<InvoiceDebt>
      title={t(`${K}.title`, "Công nợ")}
      description={t(
        `${K}.description`,
        "Công nợ phải thu, phải trả theo đối tác, tính từ hóa đơn",
      )}
      icon={<Scale className="h-4 w-4" />}
      tabs={tabs}
      overlays={
        <PartnerDebtDrawer target={state.drawer} onClose={state.closeDrawer} />
      }
    />
  );
}

export function InvoiceDebtsPage() {
  return (
    <V2PermissionGate
      permission={[
        {
          collection: V2ErpResource.INVOICE_DEBTS,
          action: V2ErpAction.READ,
        },
        {
          collection: V2ErpResource.INVOICES,
          action: V2ErpAction.READ,
        },
      ]}
    >
      <InvoiceDebtsContent />
    </V2PermissionGate>
  );
}
