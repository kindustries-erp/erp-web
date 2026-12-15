import * as React from "react";
import { useV2OverlayState } from "@/v2/shared/hooks/useV2OverlayState";
import { useV2DockedDrawerSlots } from "@/v2/shared/hooks/useV2DockedDrawerSlots";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { resetV2TableUrl } from "@/v2/shared/utils/v2TableUrl";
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
  type TaxTab,
} from "@/v2/core/invoices";
import { useInvoiceBranchesQuery } from "../api/queries/useInvoiceBranchesQuery";
import { useInvoiceDetailQuery } from "../api/queries/useInvoiceDetailQuery";
import { DETAIL_PREFIX } from "../components/organisms/invoice-shape-overlays";
import {
  TAX_TABS,
  getViewModes,
  invoiceTableId,
} from "./InvoiceShapePage.constants";
import { useInvoicePageActions } from "./useInvoicePageActions";

const toTaxTab = (key?: string): TaxTab =>
  TAX_TABS.some((tab) => tab.key === key) ? (key as TaxTab) : "all";

const toInvoiceView = (saved: V2ViewPresetState): InvoiceView => {
  const custom = saved.customViews.find((v) => v.key === saved.activeKey);
  const base = custom ? custom.baseKey : saved.activeKey;
  return base && isInvoiceView(base) ? base : "overview";
};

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

  const [saved] = React.useState(() => readV2ViewState(invoiceTableId("IN")));
  const [taxTab, setTaxTab] = React.useState<TaxTab>(() =>
    toTaxTab(saved.filterKey),
  );
  const [view, setView] = React.useState<InvoiceView>(() =>
    toInvoiceView(saved),
  );
  const [selected, setSelected] = React.useState<string[]>([]);
  /** Chiều hóa đơn của các dòng đang chọn, quyết định tài khoản gợi ý khi gán phân loại */
  const [selectedDirection, setSelectedDirection] =
    React.useState<InvoiceDirection>("IN");
  const [resetCount, setResetCount] = React.useState(0);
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

  const changeTaxTab = (key: string) => {
    setTaxTab(toTaxTab(key));
    setSelected([]);
    resetV2TableUrl("in");
    resetV2TableUrl("out");
    setResetCount((count) => count + 1);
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
    taxTab,
    view,
    setView,
    selected,
    setSelected,
    selectedDirection,
    setSelectedDirection,
    resetCount,
    overlay,
    detailId,
    renderDrawers: drawerSlots.renderSlots,
    canUpdate,
    canDelete,
    branchOptions,
    branchMap,
    viewModes: getViewModes(t),
    changeTaxTab,
    openDetail,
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
