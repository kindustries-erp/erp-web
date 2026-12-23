import {
  ClipboardList,
  LayoutGrid,
  ShoppingCart,
  type LucideIcon,
} from "lucide-react";
import {
  useProcurementQuery,
  type ProcurementListConfig,
  type ProcurementListTabState,
  type ProcurementOrderRow,
  type ProcurementRequestRow,
} from "@/v2/core/procurement";
import type { V2ModuleTab } from "@/v2/shared/components";
import type { GarageProcurementRequestStats } from "./api/garageProcurementStats";
import {
  GARAGE_PROCUREMENT_OVERVIEW_TAB,
  GarageProcurementOverview,
} from "./GarageProcurementOverview";
import type { GarageProcurementChipStat } from "./GarageProcurementRequestsPage.chipStats";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import {
  garageProcurementRequestsConfig,
  garageProcurementRequestsDisplay,
} from "./garageProcurementRequests.config";
import {
  garageProcurementOrdersConfig,
  garageProcurementOrdersDisplay,
} from "../garage-procurement-orders/garageProcurementOrders.config";

type T = (key: string, fallback: string) => string;

interface ProcurementTabInput<R extends { id: string }> {
  key: string;
  label: string;
  icon: LucideIcon;
  tone: V2ModuleTab<R>["tone"];
  stat?: GarageProcurementChipStat;
  config: ProcurementListConfig<R>;
  tableId: string;
  state: ProcurementListTabState<R>;
  onError: (error: unknown) => void;
  emptyLabel: string;
  onOpen: (id: string) => void;
}

/** Tab danh sách server-side: bảng V2 với bộ lọc có sẵn và chế độ xem của procurement. */
function buildListTab<R extends { id: string }>(
  input: ProcurementTabInput<R>,
): V2ModuleTab<R> {
  const { config, state } = input;
  return {
    key: input.key,
    label: input.label,
    icon: input.icon,
    tone: input.tone,
    ...input.stat,
    kind: "list",
    resetKey: state.resetKey,
    table: {
      tableId: input.tableId,
      columns: state.columns,
      getRowKey: (row: R) => row.id,
      mode: "server",
      fetchOptions: state.fetchOptions,
      rowActions: state.rowActions,
      onRowClick: (row: R) => input.onOpen(row.id),
      preferencesStorage: v2ColumnPreferencesStorage,
      viewPresetStorage: v2ViewPresetStorage,
      emptyLabel: input.emptyLabel,
      toolbar: {
        search: {},
        // Có panel để nút "Bộ lọc (n)" trên toolbar mở được panel cột
        filterPanel: {},
        filterGroup: state.filterGroup,
        viewModes: state.viewModes,
      },
    },
    useData: (query) =>
      useProcurementQuery(config, { ...query, ...state.filter }, input.onError),
  };
}

/** Các tab của trang Mua hàng Garage: Tổng quan (việc còn dở), Đề nghị mua hàng, Đơn mua hàng. */
export function buildGarageProcurementTabs(args: {
  t: T;
  requests: ProcurementListTabState<ProcurementRequestRow>;
  orders: ProcurementListTabState<ProcurementOrderRow>;
  onRequestsError: (error: unknown) => void;
  onOrdersError: (error: unknown) => void;
  onOpenRequest: (id: string) => void;
  onOpenOrder: (id: string) => void;
  requestStat?: GarageProcurementChipStat;
  orderStat?: GarageProcurementChipStat;
  requestStats?: GarageProcurementRequestStats;
}): V2ModuleTab<any>[] {
  const { t, requests, orders } = args;
  return [
    {
      key: GARAGE_PROCUREMENT_OVERVIEW_TAB,
      label: t("v2.garageProcurementRequests.overview.tab", "Tổng quan"),
      icon: LayoutGrid,
      tone: "neutral",
      kind: "dashboard",
      content: <GarageProcurementOverview requestStats={args.requestStats} />,
    },
    buildListTab<ProcurementRequestRow>({
      key: "requests",
      label: t("v2.garageProcurementRequests.tab", "Đề nghị mua hàng, dịch vụ"),
      icon: ClipboardList,
      tone: "warning",
      stat: args.requestStat,
      onOpen: args.onOpenRequest,
      config: garageProcurementRequestsConfig,
      tableId: garageProcurementRequestsDisplay.tableId,
      state: requests,
      onError: args.onRequestsError,
      emptyLabel: t("v2.procurement.empty", "Không có dữ liệu"),
    }),
    buildListTab<ProcurementOrderRow>({
      key: "orders",
      label: t("v2.garageProcurementOrders.tab", "Đơn mua hàng"),
      icon: ShoppingCart,
      tone: "success",
      stat: args.orderStat,
      onOpen: args.onOpenOrder,
      config: garageProcurementOrdersConfig,
      tableId: garageProcurementOrdersDisplay.tableId,
      state: orders,
      onError: args.onOrdersError,
      emptyLabel: t("v2.procurement.empty", "Không có dữ liệu"),
    }),
  ];
}
