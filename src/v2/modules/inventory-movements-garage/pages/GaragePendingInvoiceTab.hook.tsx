import * as React from "react";
import { Eye, FileClock, FileSearch, FileX2 } from "lucide-react";
import {
  buildPendingReceiptLineColumns,
  usePendingReceiptLinesQuery,
  type PendingReceiptLine,
  type ReceiptInvoiceAction,
} from "@/v2/core/goods-receipts";
import type {
  InvoiceItemLinkRow,
  StockBalanceRow,
} from "@/v2/core/inventory-movements";
import type { V2ModuleTab } from "@/v2/shared/components";
import { v2ColumnPreferencesStorage } from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2GlobalDocumentDrawerStore } from "@/v2/shared/stores/useV2GlobalDocumentDrawerStore";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { GARAGE_PURCHASE_RECEIPT_TYPE } from "../inventoryMovementsGarage.config";
import {
  garageGoodsReceiptsConfig,
  garageReceiptInvoiceMatching as matching,
} from "../purchase-receipts/garageGoodsReceipts.config";

type Translate = (key: string, fallback?: string) => string;

export const GARAGE_PENDING_INVOICE_TAB = "pending-invoice";
const P = "v2.receiptInvoices";
const { keys } = garageGoodsReceiptsConfig;

/** Tab "Chờ hóa đơn" của trang tồn kho: dòng phiếu nhập chưa có hóa đơn, chọn hóa đơn hoặc chốt nhiều dòng */
export function useGaragePendingInvoiceTab(t: Translate) {
  const canRead = useV2HasPermission({
    collection: V2ErpResource.GARAGE_GOODS_RECEIPTS,
    action: V2ErpAction.READ,
  });
  const canUpdate = useV2HasPermission({
    collection: matching.permissionCollection,
    action: V2ErpAction.UPDATE,
  });
  const openDocument = useV2GlobalDocumentDrawerStore(
    (s) => s.openGlobalDocument,
  );
  const [action, setAction] = React.useState<ReceiptInvoiceAction | null>(null);
  const [selected, setSelected] = React.useState<string[]>([]);

  const onError = React.useCallback(
    (error: unknown) => {
      const title = t(`${P}.loadError`, "Không thể tải hóa đơn của phiếu nhập");
      useV2ToastStore.getState().showToast({
        variant: "destructive",
        title,
        description: extractV2ApiError(error, title),
      });
    },
    [t],
  );

  const pickReceipt = React.useCallback(
    (row: InvoiceItemLinkRow) =>
      setAction({
        type: "pick",
        target: {
          id: row.id,
          label: `${row.invoiceNo} · ${row.itemCode} · ${row.description ?? ""}`,
        },
      }),
    [],
  );

  const tab = React.useMemo(() => {
    const view = (row: PendingReceiptLine) =>
      openDocument({
        docType: "garage_stock_voucher",
        tabKey: GARAGE_PURCHASE_RECEIPT_TYPE,
        recordId: row.receiptId,
      });
    const pick = (row: PendingReceiptLine) =>
      setAction({
        type: "pickInvoice",
        receipt: { id: row.receiptId, label: row.receiptNo },
      });
    const confirm = (lineIds: string[]) =>
      setAction({ type: "confirmNoInvoice", lineIds });
    const noInvoiceLabel = t(`${P}.actions.noInvoice`, "Chốt không có hóa đơn");
    return {
      key: GARAGE_PENDING_INVOICE_TAB,
      label: t(`${P}.tab`, "Chờ hóa đơn"),
      icon: FileClock,
      tone: "warning",
      kind: "list",
      table: {
        tableId: "goods-receipts-pending-invoice-garage-table",
        columns: buildPendingReceiptLineColumns(
          t,
          view,
          canUpdate ? pick : undefined,
        ),
        getRowKey: (row) => row.lineId,
        mode: "server",
        enableRowSelection: canUpdate,
        selectedKeys: selected,
        onSelectionChange: setSelected,
        rowActions: (row) => [
          {
            groupLabel: t(`${P}.actions.group`, "Hóa đơn"),
            items: [
              {
                label: t(`${P}.actions.view`, "Xem phiếu nhập"),
                icon: <Eye className="h-3.5 w-3.5" />,
                onClick: () => view(row),
              },
              ...(canUpdate
                ? [
                    {
                      label: t(`${P}.document.title`, "Chọn hóa đơn"),
                      icon: <FileSearch className="h-3.5 w-3.5" />,
                      onClick: () => pick(row),
                    },
                    {
                      label: noInvoiceLabel,
                      icon: <FileX2 className="h-3.5 w-3.5" />,
                      variant: "danger" as const,
                      onClick: () => confirm([row.lineId]),
                    },
                  ]
                : []),
            ],
          },
        ],
        preferencesStorage: v2ColumnPreferencesStorage,
        emptyLabel: t(`${P}.empty`, "Không có dòng phiếu nhập nào chờ hóa đơn"),
        toolbar: {
          search: {},
          filterPanel: {},
          enableFullscreen: true,
          bulkActions: [
            {
              groupLabel: t(`${P}.actions.group`, "Hóa đơn"),
              items: [
                {
                  key: "confirm-no-invoice",
                  label: noInvoiceLabel,
                  icon: <FileX2 className="h-3.5 w-3.5" />,
                  onClick: () => confirm(selected),
                },
              ],
            },
          ],
        },
      },
      useData: (query) =>
        usePendingReceiptLinesQuery({
          api: matching.api,
          keys,
          query,
          onError,
        }),
    } satisfies V2ModuleTab<PendingReceiptLine>;
  }, [canUpdate, onError, openDocument, selected, t]);

  return {
    canRead,
    // V2ModulePage chỉ nhận một kiểu dòng cho mọi tab
    tab: tab as unknown as V2ModuleTab<StockBalanceRow>,
    keys,
    matching,
    action,
    setAction,
    clearSelection: () => setSelected([]),
    pickReceipt,
  };
}
