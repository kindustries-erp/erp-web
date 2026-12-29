import * as React from "react";
import { Warehouse } from "lucide-react";
import {
  V2ModulePage,
  V2ModulePageTabVariant,
  V2PermissionGate,
} from "@/v2/shared/components";
import type { V2ModuleTab } from "@/v2/shared/components";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import {
  StockLedgerDrawer,
  useStockBalanceListController,
  useStockBalancesOverviewQuery,
  useStockBalancesQuery,
} from "@/v2/core/inventory-movements";
import type { StockBalanceRow } from "@/v2/core/inventory-movements";
import { ReceiptInvoiceActions } from "@/v2/core/goods-receipts";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2GlobalDocumentDrawerStore } from "@/v2/shared/stores/useV2GlobalDocumentDrawerStore";
import { useV2InvalidateQueries } from "@/v2/shared/hooks/useV2InvalidateQueries";
import {
  garageStockTransferConfig as config,
  garageInvoiceStockConfig,
} from "../inventoryMovementsGarage.config";
import "../inventoryMovementsGarage.locale";
import {
  GARAGE_STOCK_BALANCE_TABS,
  buildGarageStockTabMetrics,
  buildGarageStockTabTooltipRows,
} from "./GarageStockBalancesPage.tabs";
import { GarageInvoiceStockOverlays } from "./GarageInvoiceStockOverlays";
import { useGarageInvoiceStockTabs } from "./GarageInvoiceStockTabs.hook";
import { useGaragePendingInvoiceTab } from "./GaragePendingInvoiceTab.hook";
import { GarageWarehouseFilter } from "./GarageWarehouseFilter";
import { GarageWarehouseOverlays } from "./GarageWarehouseOverlays";
import { useGarageWarehouseTab } from "./GarageWarehouseTab.hook";

const INVOICE_STOCK = V2ErpResource.GARAGE_INVOICE_STOCK;

function GarageStockBalancesContent() {
  const state = useStockBalanceListController(config);
  const { t } = state;
  const overview = useStockBalancesOverviewQuery({
    api: config.api,
    keys: config.keys,
    warehouseId: state.warehouseId,
  });
  const counts = overview.tabCounts;
  const { totalQty, totalValue } = overview;

  const refreshStats = useV2InvalidateQueries(
    config.keys.counts("balances"),
    garageInvoiceStockConfig.keys.all,
  );
  const canReadInvoiceStock = useV2HasPermission({
    collection: INVOICE_STOCK,
    action: V2ErpAction.READ,
  });
  const canUpdateInvoiceStock = useV2HasPermission({
    collection: INVOICE_STOCK,
    action: V2ErpAction.UPDATE,
  });
  const pendingInvoice = useGaragePendingInvoiceTab(t);
  const invoiceStock = useGarageInvoiceStockTabs(
    t,
    canUpdateInvoiceStock,
    pendingInvoice.canRead ? pendingInvoice.pickReceipt : undefined,
  );
  const warehouse = useGarageWarehouseTab(t);
  const openDocument = useV2GlobalDocumentDrawerStore(
    (s) => s.openGlobalDocument,
  );

  const warehouseFilter = warehouse.canRead ? (
    <GarageWarehouseFilter
      value={state.warehouseId}
      onChange={state.setWarehouseId}
    />
  ) : undefined;

  const tabs = React.useMemo<V2ModuleTab<StockBalanceRow>[]>(() => {
    const stockTabs: V2ModuleTab<StockBalanceRow>[] =
      GARAGE_STOCK_BALANCE_TABS.map(({ tab, key, label, icon, tone }) => ({
        key: tab,
        label: t(`v2.inventoryMovements.balance.tabs.${key}`, label),
        icon,
        tone,
        badgeCount: counts[tab],
        badgeCountSuffix: t("v2.inventoryMovements.balance.itemsSuffix", "mã"),
        metrics: buildGarageStockTabMetrics(tab, totalQty, totalValue),
        tooltipRows: buildGarageStockTabTooltipRows(
          tab,
          totalQty,
          totalValue,
          t,
        ),
        kind: "list" as const,
        resetKey: `${state.tableId}-${tab}-${state.tableKey}-${state.warehouseId}`,
        table: {
          tableId: state.tableId,
          columns: state.columns,
          getRowKey: (row) => row.id,
          mode: "server" as const,
          fetchOptions: config.api.balanceOptions
            ? (params) => config.api.balanceOptions!(params, state.warehouseId)
            : undefined,
          preferencesStorage: v2ColumnPreferencesStorage,
          viewPresetStorage: v2ViewPresetStorage,
          emptyLabel: t(
            "v2.inventoryMovements.balance.empty",
            "Chưa có hàng tồn kho",
          ),
          toolbarExtra: warehouseFilter,
          toolbar: {
            search: {},
            filterPanel: {},
            enableFullscreen: true,
            viewModes: {
              items: [
                {
                  key: "overview",
                  label: t("v2.inventoryMovements.views.overview", "Tổng quan"),
                },
                {
                  key: "all",
                  label: t("v2.inventoryMovements.views.all", "Tất cả cột"),
                },
              ],
              activeKey: state.view,
              onSelect: state.selectView,
            },
          },
        },
        useData: (query) =>
          useStockBalancesQuery({
            api: config.api,
            keys: config.keys,
            query,
            tab,
            warehouseId: state.warehouseId || undefined,
            onError: state.onListError,
          }),
      }));
    return [
      ...stockTabs,
      ...(canReadInvoiceStock ? invoiceStock.tabs : []),
      ...(pendingInvoice.canRead ? [pendingInvoice.tab] : []),
      ...(warehouse.canRead ? [warehouse.tab] : []),
    ];
  }, [
    state,
    t,
    counts,
    totalQty,
    totalValue,
    warehouseFilter,
    canReadInvoiceStock,
    invoiceStock.tabs,
    pendingInvoice.canRead,
    pendingInvoice.tab,
    warehouse.canRead,
    warehouse.tab,
  ]);

  return (
    <V2ModulePage<StockBalanceRow>
      title={t("v2.garageStockBalances.title", "Tồn kho Garage")}
      description={t(
        "v2.garageStockBalances.description",
        "Số dư tồn theo mã hàng và thẻ kho",
      )}
      icon={<Warehouse className="h-4 w-4" />}
      tabs={tabs}
      onRefresh={refreshStats}
      tabVariant={V2ModulePageTabVariant.HEADER}
      overlays={
        <>
          {state.ledger && (
            <StockLedgerDrawer
              config={config}
              itemCode={state.ledger.itemCode}
              itemName={state.ledger.itemName}
              itemInfo={state.ledger}
              warehouseId={state.warehouseId || undefined}
              onOpenDocument={(tabKey, recordId) =>
                openDocument({
                  docType: "garage_stock_voucher",
                  tabKey,
                  recordId,
                })
              }
              onClose={state.closeLedger}
            />
          )}
          {canReadInvoiceStock && (
            <GarageInvoiceStockOverlays state={invoiceStock} />
          )}
          {pendingInvoice.canRead && (
            <ReceiptInvoiceActions
              keys={pendingInvoice.keys}
              matching={pendingInvoice.matching}
              action={pendingInvoice.action}
              onAction={pendingInvoice.setAction}
              onDone={pendingInvoice.clearSelection}
            />
          )}
          {warehouse.canRead && <GarageWarehouseOverlays state={warehouse} />}
        </>
      }
    />
  );
}

export function GarageStockBalancesPage() {
  return (
    <V2PermissionGate
      permission={{
        collection: V2ErpResource.GARAGE_STOCK_LEDGER,
        action: V2ErpAction.READ,
      }}
    >
      <GarageStockBalancesContent />
    </V2PermissionGate>
  );
}
