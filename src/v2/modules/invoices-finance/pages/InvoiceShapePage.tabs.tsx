import * as React from "react";
import { ArrowDownLeft, ArrowUpRight, LayoutGrid } from "lucide-react";
import type { V2ModuleTab } from "@/v2/shared/components";
import { buildV2CompareBulkActions } from "@/v2/shared/components/organisms/v2-standard-table/utils/v2CompareBulkAction";
import type { V2StatsResponse } from "@/v2/shared/types/v2-stats";
import {
  InvoiceExcludedNote,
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
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { createInvoiceFetchOptions } from "../api/queries/useInvoiceColumnOptions";
import { useInvoiceDashboardQuery } from "../api/queries/useInvoiceDashboardQuery";
import { useInvoiceList } from "../api/queries/useInvoiceShapeQuery";
import {
  buildInvoiceDirectionChipStats,
  buildInvoiceOverviewChipStats,
} from "./InvoiceShapePage.chip";
import { getListFilters, invoiceTableId } from "./InvoiceShapePage.constants";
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
    listFilters,
    views,
    setView,
    selected,
    setSelected,
    setSelectedDirection,
    openCompare,
    changeListFilter,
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

  const listFilter = listFilters[direction];
  const view = views[direction];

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
    onCopyInvoiceNo: (invoiceNo) => {
      void navigator.clipboard?.writeText(invoiceNo);
      useV2ToastStore.getState().showToast({
        title: t(
          "v2.invoices.actions.copiedInvoiceNo",
          "Đã sao chép số hóa đơn",
        ),
      });
    },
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
    resetKey: listFilter,
    initialQuery: { pageSize: 20 },
    useData: (query) => {
      const { excluded, ...data } = useInvoiceList(
        direction,
        listFilter,
        query,
      );
      return {
        ...data,
        note: excluded?.count ? (
          <InvoiceExcludedNote excluded={excluded} />
        ) : undefined,
      };
    },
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
      selectionSummary: { primaryKey: "total" },
      emptyLabel: t(
        "v2.invoices.table.empty",
        "Không tìm thấy hóa đơn nào phù hợp",
      ),
      rowActions,
      onRowClick: (row) => openDetail(row.id, "view", "info"),
      toolbar: {
        filterGroup: {
          title: t("v2.invoices.taxTabs.title", "Bộ lọc"),
          items: getListFilters(t),
          activeKey: listFilter,
          onChange: (key) => changeListFilter(direction, key),
          allKey: "all",
        },
        viewModes: {
          items: viewModes,
          activeKey: view,
          onSelect: (key) => {
            if (isInvoiceView(key)) setView(direction, key);
          },
        },
        search: {
          placeholder: t("v2.invoices.table.searchPlaceholder"),
        },
        bulkActions: buildV2CompareBulkActions({
          groupLabel: t("v2.invoices.compare.groupLabel", "So sánh"),
          actionLabel: t("v2.invoices.compare.action", "So sánh hóa đơn"),
          needMinLabel: t(
            "v2.invoices.compare.needMin",
            "Chọn từ 2 đến 3 hóa đơn để so sánh",
          ),
          exceedMaxLabel: t(
            "v2.invoices.compare.exceedMax",
            "Chỉ so sánh được tối đa 3 hóa đơn cùng lúc",
          ),
          selectedCount: selected.length,
          onCompare: () => openCompare(selected.slice(0, 3)),
        }),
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
