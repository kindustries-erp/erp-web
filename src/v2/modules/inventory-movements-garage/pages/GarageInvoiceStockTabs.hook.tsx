import * as React from "react";
import { FileText, Link2, RefreshCw } from "lucide-react";
import { V2Button } from "@/v2/shared/components";
import type { V2ModuleTab } from "@/v2/shared/components";
import { v2ColumnPreferencesStorage } from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import {
  buildInvoiceItemLinkColumns,
  buildInvoiceStockBalanceColumns,
  invoiceItemLinkFilterOptions,
  useInvoiceItemLinksQuery,
  useStockBalancesQuery,
} from "@/v2/core/inventory-movements";
import type {
  InvoiceItemLinkRow,
  InvoiceItemLinkScope,
  InvoiceStockBalanceRow,
  StockBalanceRow,
} from "@/v2/core/inventory-movements";
import {
  garageInvoiceItemLinks as links,
  garageInvoiceStockConfig as config,
} from "../inventoryMovementsGarage.config";

import {
  buildInvoiceLinkRowActions,
  type InvoiceLinkConfirm,
} from "./GarageInvoiceStockTabs.actions";

type Translate = (key: string, fallback?: string) => string;

export const GARAGE_INVOICE_STOCK_TAB = "invoice-stock";
export const GARAGE_INVOICE_LINKS_TAB = "invoice-links";
const P = "v2.inventoryMovements.invoiceStock";

/** Hai tab kho hóa đơn của trang tồn kho: danh mục xuất hóa đơn và ghép dòng hóa đơn với mã hàng */
export function useGarageInvoiceStockTabs(
  t: Translate,
  canUpdate: boolean,
  /** Mở cửa sổ chọn phiếu nhập cho dòng hóa đơn; bỏ trống khi không có quyền xem phiếu nhập */
  onReceipt?: (row: InvoiceItemLinkRow) => void,
) {
  const [ledger, setLedger] = React.useState<InvoiceStockBalanceRow | null>(
    null,
  );
  const [matching, setMatching] = React.useState<InvoiceItemLinkRow | null>(
    null,
  );
  const [confirm, setConfirm] = React.useState<InvoiceLinkConfirm | null>(null);
  const [scope, setScope] = React.useState<InvoiceItemLinkScope>("garage");

  const onError = React.useCallback(
    (error: unknown) => {
      const fallback = t(`${P}.link.loadError`, "Không thể tải dòng hóa đơn");
      useV2ToastStore.getState().showToast({
        variant: "destructive",
        title: fallback,
        description: extractV2ApiError(error, fallback),
      });
    },
    [t],
  );

  const rowActions = React.useCallback(
    (row: InvoiceItemLinkRow) =>
      buildInvoiceLinkRowActions(t, row, setMatching, setConfirm, onReceipt),
    [onReceipt, t],
  );

  // V2ModulePage chỉ nhận một kiểu dòng cho mọi tab
  const tabs = React.useMemo(() => {
    const stockTab = {
      key: GARAGE_INVOICE_STOCK_TAB,
      label: t(`${P}.tab`, "Kho hóa đơn"),
      icon: FileText,
      tone: "neutral",
      kind: "list",
      table: {
        tableId: config.balanceTableId,
        columns: buildInvoiceStockBalanceColumns(t, setLedger),
        getRowKey: (row) => row.id,
        mode: "server",
        fetchOptions: (params) => config.api.balanceOptions!(params),
        preferencesStorage: v2ColumnPreferencesStorage,
        emptyLabel: t(`${P}.empty`, "Chưa có hàng trong kho hóa đơn"),
        toolbar: { search: {}, filterPanel: {}, enableFullscreen: true },
      },
      useData: (query) => {
        const result = useStockBalancesQuery({
          api: config.api,
          keys: config.keys,
          query,
          tab: "ALL",
          onError,
        });
        return { ...result, items: result.items as InvoiceStockBalanceRow[] };
      },
    } satisfies V2ModuleTab<InvoiceStockBalanceRow>;

    const linksTab = {
      key: GARAGE_INVOICE_LINKS_TAB,
      label: t(`${P}.linksTab`, "Ghép dòng hóa đơn"),
      icon: Link2,
      tone: "warning",
      kind: "list",
      resetKey: `${links.tableId}-${scope}`,
      initialQuery: { columnFilters: { status: ["PENDING", "SHORT"] } },
      table: {
        tableId: links.tableId,
        columns: buildInvoiceItemLinkColumns(
          t,
          canUpdate ? setMatching : undefined,
          { onPick: canUpdate ? onReceipt : undefined },
        ),
        getRowKey: (row) => row.id,
        mode: "server",
        rowActions: canUpdate ? rowActions : undefined,
        fetchOptions: async ({ columnKey }) => {
          const items = invoiceItemLinkFilterOptions(t, columnKey);
          return { items, total: items.length, next: null };
        },
        preferencesStorage: v2ColumnPreferencesStorage,
        emptyLabel:
          scope === "garage"
            ? t(
                `${P}.link.empty`,
                'Chưa có dòng nào. Chọn "Mọi hóa đơn" để tìm hóa đơn cần ghép.',
              )
            : t(`${P}.link.emptyAll`, "Không có dòng hóa đơn phù hợp"),
        toolbarExtra: canUpdate ? (
          <V2Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5"
            onClick={() => setConfirm({ kind: "rescan" })}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {t(`${P}.actions.rescan`, "Quét lại")}
          </V2Button>
        ) : undefined,
        toolbar: {
          search: {},
          filterPanel: {},
          enableFullscreen: true,
          viewModes: {
            items: [
              {
                key: "garage",
                label: t(`${P}.scope.garage`, "Hóa đơn đã ghép"),
              },
              { key: "all", label: t(`${P}.scope.all`, "Mọi hóa đơn") },
            ],
            activeKey: scope,
            onSelect: (key) => setScope(key as InvoiceItemLinkScope),
          },
        },
      },
      useData: (query) =>
        useInvoiceItemLinksQuery({
          api: links.api,
          keys: config.keys,
          query,
          scope,
          onError,
        }),
    } satisfies V2ModuleTab<InvoiceItemLinkRow>;

    return [stockTab, linksTab] as unknown as V2ModuleTab<StockBalanceRow>[];
  }, [canUpdate, onError, onReceipt, rowActions, scope, t]);

  return {
    tabs,
    ledger,
    closeLedger: () => setLedger(null),
    matching,
    closeMatching: () => setMatching(null),
    confirm,
    closeConfirm: () => setConfirm(null),
  };
}

export type GarageInvoiceStockTabsState = ReturnType<
  typeof useGarageInvoiceStockTabs
>;
