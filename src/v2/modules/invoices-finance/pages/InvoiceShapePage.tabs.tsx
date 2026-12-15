import * as React from "react";
import { ArrowDownLeft, ArrowUpRight, LayoutGrid } from "lucide-react";
import type { V2ModuleTab } from "@/v2/shared/components";
import type { V2StatsResponse } from "@/v2/shared/types/v2-stats";
import {
  InvoiceShapeDashboard,
  buildInvoiceColumns,
  buildInvoiceRowActions,
  isInvoiceView,
  type InvoiceDirection,
  type InvoiceRow,
} from "@/v2/core/invoices";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";
import { createInvoiceFetchOptions } from "../api/queries/useInvoiceColumnOptions";
import { useInvoiceDashboardQuery } from "../api/queries/useInvoiceDashboardQuery";
import { useInvoiceList } from "../api/queries/useInvoiceShapeQuery";
import {
  buildInvoiceDirectionChipStats,
  buildInvoiceOverviewChipStats,
} from "./InvoiceShapePage.chip";
import { getTaxTabs, invoiceTableId } from "./InvoiceShapePage.constants";
import type { InvoiceShapePageState } from "./InvoiceShapePage.hook";

/** Tab Tổng quan gắn query dữ liệu dashboard của module */
const InvoicesDashboardTab: React.FC = () => {
  const { data, isLoading, isError, refetch } = useInvoiceDashboardQuery();
  return (
    <InvoiceShapeDashboard
      data={data}
      isLoading={isLoading}
      isError={isError}
      onRetry={() => void refetch()}
    />
  );
};

const buildListTab = (
  state: InvoiceShapePageState,
  direction: InvoiceDirection,
  label: string,
  stats?: V2StatsResponse,
): V2ModuleTab<InvoiceRow> => {
  const {
    t,
    taxTab,
    view,
    setView,
    selected,
    setSelected,
    setSelectedDirection,
    resetCount,
    changeTaxTab,
    openDetail,
    canUpdate,
    canDelete,
    branchOptions,
    branchMap,
    viewModes,
    onDownloadXml,
    onDownloadPdf,
    setDeleteTarget,
    openConfig,
  } = state;

  const columns = buildInvoiceColumns(
    view,
    (id) => openDetail(id, "view", "info"),
    direction,
    { t, branchOptions, branchMap },
  );

  const rowActions = buildInvoiceRowActions({
    t,
    direction,
    canUpdate,
    canDelete,
    onOpenDetail: (row, mode, tab) => openDetail(row.id, mode, tab),
    onOpenMiniView: (row) =>
      useV2MiniViewStore.getState().openMiniView({
        docType: "invoice",
        recordId: row.id,
        title: `${row.serialNo ? `${row.serialNo}-` : ""}${row.invoiceNo}`,
        subtitle: row.partner,
      }),
    onDownloadXml,
    onDownloadPdf,
    onOpenNetOff: (row) => openDetail(row.id, "view", "netoff"),
    onRequestDelete: setDeleteTarget,
    onOpenConfig: openConfig,
  });

  return {
    key: direction.toLowerCase(),
    label,
    icon: direction === "IN" ? ArrowDownLeft : ArrowUpRight,
    tone: direction === "IN" ? "warning" : "success",
    ...buildInvoiceDirectionChipStats(direction, stats, t),
    kind: "list",
    resetKey: String(resetCount),
    initialQuery: { pageSize: 20 },
    useData: (query) => useInvoiceList(direction, taxTab, query),
    table: {
      tableId: invoiceTableId(direction),
      columns,
      getRowKey: (row) => row.id,
      mode: "server",
      fetchOptions: createInvoiceFetchOptions(direction),
      preferencesStorage: v2ColumnPreferencesStorage,
      viewPresetStorage: v2ViewPresetStorage,
      enableRowSelection: true,
      selectedKeys: selected,
      onSelectionChange: (keys) => {
        setSelectedDirection(direction);
        setSelected(keys);
      },
      emptyLabel: t(
        "v2.invoices.table.empty",
        "Không tìm thấy hóa đơn nào phù hợp",
      ),
      rowActions,
      toolbar: {
        filterGroup: {
          title: t("v2.invoices.taxTabs.title", "Loại hóa đơn thuế"),
          items: getTaxTabs(t),
          activeKey: taxTab,
          onChange: changeTaxTab,
          allKey: "all",
        },
        viewModes: {
          items: viewModes,
          activeKey: view,
          onSelect: (key) => {
            if (isInvoiceView(key)) setView(key);
          },
        },
        search: {
          placeholder: t("v2.invoices.table.searchPlaceholder"),
        },
        filterPanel: {},
        enableFullscreen: true,
      },
    },
  };
};

/** Tab của trang: tổng quan (dashboard) + danh sách hóa đơn mua vào / bán ra */
export const buildInvoiceTabs = (
  state: InvoiceShapePageState,
  stats?: V2StatsResponse,
): V2ModuleTab<InvoiceRow>[] => [
  {
    key: "overview",
    label: state.t("v2.invoices.tabs.overview", "Tổng quan"),
    icon: LayoutGrid,
    tone: "neutral",
    ...buildInvoiceOverviewChipStats(stats, state.t),
    kind: "dashboard",
    content: <InvoicesDashboardTab />,
  },
  buildListTab(
    state,
    "IN",
    state.t("v2.invoices.tabs.in", "Hóa đơn mua vào"),
    stats,
  ),
  buildListTab(
    state,
    "OUT",
    state.t("v2.invoices.tabs.out", "Hóa đơn bán ra"),
    stats,
  ),
];
