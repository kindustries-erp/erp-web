import * as React from "react";
import { useV2OverlayState } from "@/v2/shared/hooks/useV2OverlayState";
import { useV2TabDrill } from "@/v2/shared/hooks/useV2TabDrill";
import { useV2DockedDrawerSlots } from "@/v2/shared/hooks/useV2DockedDrawerSlots";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { v2ViewPresetStorage } from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import {
  readV2ViewState,
  type V2ViewPresetState,
} from "@/v2/shared/components";
import {
  isInvoiceView,
  type InvoiceDetailMode,
  type InvoiceDetailTabKey,
  type InvoiceDirection,
  type InvoiceView,
} from "@/v2/core/invoices";
import { useInvoiceBranchesQuery } from "../api/queries/useInvoiceBranchesQuery";
import { useInvoiceDetailQuery } from "../api/queries/useInvoiceDetailQuery";
import { DETAIL_PREFIX } from "../components/organisms/invoice-shape-overlays";
import { useInvoiceListFilter } from "../hooks/useInvoiceListFilter";
import { useInvoiceMonthDefault } from "../hooks/useInvoiceMonthDefault";
import { getViewModes, invoiceTableId } from "./InvoiceShapePage.constants";
import { useInvoicePageActions } from "./useInvoicePageActions";

const toInvoiceView = (saved: V2ViewPresetState): InvoiceView => {
  const custom = saved.customViews.find((v) => v.key === saved.activeKey);
  const base = custom ? custom.baseKey : saved.activeKey;
  return base && isInvoiceView(base) ? base : "overview";
};

/** Đọc đúng nơi bảng đang lưu; mặc định của `readV2ViewState` là nơi lưu cũ nên phải truyền storage */
const readInvoiceView = (direction: InvoiceDirection): InvoiceView =>
  toInvoiceView(
    readV2ViewState(invoiceTableId(direction), v2ViewPresetStorage),
  );

export interface InvoiceDrawerTarget {
  id: string;
  mode: InvoiceDetailMode;
  tab: InvoiceDetailTabKey;
}

/** State của trang hóa đơn điện tử V2 */
export const useInvoiceShapePage = () => {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);

  const canUpdate = useV2HasPermission({
    collection: V2ErpResource.INVOICES,
    action: V2ErpAction.UPDATE,
  });
  const canDelete = useV2HasPermission({
    collection: V2ErpResource.INVOICES,
    action: V2ErpAction.DELETE,
  });

  const inFilter = useInvoiceListFilter("in");
  const outFilter = useInvoiceListFilter("out");
  /** Mỗi chiều hóa đơn nhớ chế độ xem riêng, đọc từ đúng bảng đã lưu */
  const [views, setViews] = React.useState<
    Record<InvoiceDirection, InvoiceView>
  >(() => ({
    IN: readInvoiceView("IN"),
    OUT: readInvoiceView("OUT"),
  }));
  const setView = (direction: InvoiceDirection, view: InvoiceView) =>
    setViews((current) => ({ ...current, [direction]: view }));
  const [selected, setSelected] = React.useState<string[]>([]);
  /** Chiều hóa đơn của các dòng đang chọn, quyết định tài khoản gợi ý khi gán phân loại */
  const [selectedDirection, setSelectedDirection] =
    React.useState<InvoiceDirection>("IN");
  const [detailMode, setDetailMode] = React.useState<InvoiceDetailMode>("view");
  const [detailTab, setDetailTab] = React.useState<InvoiceDetailTabKey>("info");
  const [compareIds, setCompareIds] = React.useState<string[] | null>(null);

  const overlay = useV2OverlayState();
  const { branchOptions, branchMap } = useInvoiceBranchesQuery();
  const drawerSlots = useV2DockedDrawerSlots<InvoiceDrawerTarget>(
    (target) => `invoice:${target.id}`,
  );

  const detailId = overlay.stack
    .find((id) => id.startsWith(DETAIL_PREFIX))
    ?.slice(DETAIL_PREFIX.length);
  const detail = useInvoiceDetailQuery(detailId);
  const actions = useInvoicePageActions(t, showToast, detailId);

  React.useEffect(() => {
    if (detailId) {
      drawerSlots.setDrawer({ id: detailId, mode: detailMode, tab: detailTab });
    } else {
      drawerSlots.setDrawer(null);
    }
  }, [detailId]);

  const changeListFilter = (direction: InvoiceDirection, key: string) => {
    setSelected([]);
    (direction === "IN" ? inFilter : outFilter).setListFilter(key);
  };

  const tabDrill = useV2TabDrill();
  const monthDefaults = {
    IN: useInvoiceMonthDefault(
      "IN",
      "invoices",
      `${inFilter.listFilter}:${tabDrill.resetKeyOf("in")}`,
    ),
    OUT: useInvoiceMonthDefault(
      "OUT",
      "invoices",
      `${outFilter.listFilter}:${tabDrill.resetKeyOf("out")}`,
    ),
  };
  /** Từ tab Tổng quan sang danh sách đã lọc sẵn */
  const openList = (
    direction: InvoiceDirection,
    query: Partial<V2TableQuery>,
  ) => {
    setSelected([]);
    tabDrill.drill(direction.toLowerCase(), query);
  };

  const openDetail = (
    id: string,
    mode: InvoiceDetailMode = "view",
    tab: InvoiceDetailTabKey = "info",
  ) => {
    setDetailMode(mode);
    setDetailTab(tab);
    if (detailId && detailId !== id) {
      overlay.close(`${DETAIL_PREFIX}${detailId}`);
    }
    overlay.open(`${DETAIL_PREFIX}${id}`);
  };

  return {
    t,
    listFilters: { IN: inFilter.listFilter, OUT: outFilter.listFilter },
    views,
    setView,
    selected,
    setSelected,
    selectedDirection,
    setSelectedDirection,
    overlay,
    detailId,
    renderDrawers: drawerSlots.renderSlots,
    canUpdate,
    canDelete,
    branchOptions,
    branchMap,
    viewModes: getViewModes(t),
    changeListFilter,
    openDetail,
    openList,
    monthDefaults,
    detailMode,
    detailTab,
    invoice: detail.data,
    compareIds,
    openCompare: setCompareIds,
    closeCompare: () => setCompareIds(null),
    ...actions,
  };
};

export type InvoiceShapePageState = ReturnType<typeof useInvoiceShapePage>;
