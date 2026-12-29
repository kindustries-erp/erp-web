import * as React from "react";
import { Scale } from "lucide-react";
import { V2Switch } from "@/v2/shared/components/atoms/v2-switch";
import { useV2PageTabs } from "@/v2/shared/components/molecules/v2-tab-panel";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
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
import { PendingInvoicePanel } from "../components/organisms/pending-invoice-panel";
import type { InvoiceDebt } from "../domain/entities/invoiceDebt";
import { PartnerDebtDrawer } from "../drawers/partner-debt-drawer";
import {
  INVOICE_DEBT_TABS,
  useInvoiceDebtsPage,
  type InvoiceDebtsPageState,
} from "./useInvoiceDebtsPage";
import "../invoiceDebts.locale";

const K = "v2.invoiceDebts";
const PENDING_INVOICES_TAB = "pending-invoices";

function InvoiceDebtsContent() {
  const state = useInvoiceDebtsPage();
  const { t } = state;

  const tabs = React.useMemo<V2ModuleTab<InvoiceDebt>[]>(
    () => [
      ...INVOICE_DEBT_TABS.map(
        ({ key, partnerType }): V2ModuleTab<InvoiceDebt> => ({
          key,
          label:
            partnerType === "CUSTOMER"
              ? t(`${K}.tabs.receivable`, "Phải thu")
              : t(`${K}.tabs.payable`, "Phải trả"),
          kind: "list" as const,
          table: {
            tableId: `erp-invoice-debts-ledger-v2-${key}`,
            columns: state.columns[partnerType],
            getRowKey: (row: InvoiceDebt) => row.id,
            mode: "server" as const,
            fetchOptions: (params) =>
              invoiceDebtsV2Api.options(
                params,
                partnerType,
                state.invoiceFlag,
                state.groupLinks,
              ),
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
            useInvoiceDebtsQuery(
              query,
              partnerType,
              state.onListError,
              state.invoiceFlag,
              state.groupLinks,
            ),
        }),
      ),
      {
        key: PENDING_INVOICES_TAB,
        label: t(`${K}.tabs.pendingInvoices`, "Chờ hóa đơn"),
        kind: "dashboard" as const,
        content: <PendingInvoicePanel />,
      },
    ],
    [state.columns, state.onListError, state.invoiceFlag, state.groupLinks, t],
  );

  return (
    <V2ModulePage<InvoiceDebt>
      title={t(`${K}.title`, "Công nợ")}
      description={t(
        `${K}.description`,
        "Công nợ phải thu, phải trả theo đối tác trên sổ cái 131/331, gồm cả khoản không hóa đơn; đối chiếu với hóa đơn",
      )}
      icon={<Scale className="h-4 w-4" />}
      tabs={tabs}
      actions={<InvoiceDebtsActions state={state} />}
      overlays={
        <PartnerDebtDrawer target={state.drawer} onClose={state.closeDrawer} />
      }
    />
  );
}

/** Bộ lọc của trang: gộp đối tác liên kết và lọc theo Y. */
function InvoiceDebtsActions({ state }: { state: InvoiceDebtsPageState }) {
  const { t } = state;
  const page = useV2PageTabs();
  if (page?.activeTab === PENDING_INVOICES_TAB) return null;
  return (
    <div className="flex flex-wrap items-center gap-3">
      <V2Switch
        data-testid="invoice-debts-group-links"
        checked={state.groupLinks}
        onCheckedChange={state.setGroupLinks}
        label={t(`${K}.groupLinks`, "Gộp đối tác liên kết")}
      />
      <div className="w-52" data-testid="invoice-debts-flag-filter">
        <V2Combobox
          searchable={false}
          clearable={false}
          value={state.invoiceFlag || "all"}
          onValueChange={(value) =>
            state.setInvoiceFlag(value === "1" || value === "0" ? value : "")
          }
          options={[
            {
              value: "all",
              label: t(`${K}.flags.all`, "Tất cả (Y=1 và Y=0)"),
            },
            {
              value: "1",
              label: t(`${K}.flags.withInvoice`, "Có hóa đơn (Y=1)"),
            },
            {
              value: "0",
              label: t(`${K}.flags.noInvoice`, "Không hóa đơn (Y=0)"),
            },
          ]}
          aria-label={t(`${K}.flags.label`, "Lọc theo hóa đơn")}
        />
      </div>
    </div>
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
