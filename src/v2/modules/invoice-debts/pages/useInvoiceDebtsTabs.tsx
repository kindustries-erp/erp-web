import * as React from "react";
import type { V2ModuleTab } from "@/v2/shared/components/templates/v2-module-page/V2ModulePage.type";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { useInvoiceDebtsQuery } from "../api/queries/useInvoiceDebtsQuery";
import { useInvoiceDebtsSource } from "../api/useInvoiceDebtsSource";
import { PendingInvoicePanel } from "../components/organisms/pending-invoice-panel";
import type { InvoiceDebt } from "../domain/entities/invoiceDebt";
import {
  INVOICE_DEBT_TABS,
  type InvoiceDebtsPageState,
} from "./useInvoiceDebtsPage";

const K = "v2.invoiceDebts";
export const PENDING_INVOICES_TAB = "pending-invoices";

export interface InvoiceDebtsTabsOptions {
  /** Tiền tố khóa tab, cũng là tiền tố bộ lọc bảng trên URL; phần nhúng dùng để không đụng tab của trang chủ quản. */
  keyPrefix?: string;
  tableIdPrefix?: string;
}

/** Ba phần của công nợ sổ cái: Phải thu, Phải trả, Chờ hóa đơn. Dùng chung cho trang riêng và phần nhúng. */
export function useInvoiceDebtsTabs(
  state: InvoiceDebtsPageState,
  {
    keyPrefix = "",
    tableIdPrefix = "erp-invoice-debts-ledger-v2",
  }: InvoiceDebtsTabsOptions = {},
): V2ModuleTab<InvoiceDebt>[] {
  const { t } = state;
  const { api } = useInvoiceDebtsSource();
  return React.useMemo<V2ModuleTab<InvoiceDebt>[]>(
    () => [
      ...INVOICE_DEBT_TABS.map(
        ({ key, partnerType }): V2ModuleTab<InvoiceDebt> => ({
          key: `${keyPrefix}${key}`,
          label:
            partnerType === "CUSTOMER"
              ? t(`${K}.tabs.receivable`, "Phải thu")
              : t(`${K}.tabs.payable`, "Phải trả"),
          kind: "list" as const,
          table: {
            tableId: `${tableIdPrefix}-${key}`,
            columns: state.columns[partnerType],
            getRowKey: (row: InvoiceDebt) => row.id,
            mode: "server" as const,
            fetchOptions: (params) =>
              api.options(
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
        key: `${keyPrefix}${PENDING_INVOICES_TAB}`,
        label: t(`${K}.tabs.pendingInvoices`, "Chờ hóa đơn"),
        kind: "dashboard" as const,
        content: <PendingInvoicePanel />,
      },
    ],
    [
      api,
      keyPrefix,
      tableIdPrefix,
      state.columns,
      state.onListError,
      state.invoiceFlag,
      state.groupLinks,
      t,
    ],
  );
}
