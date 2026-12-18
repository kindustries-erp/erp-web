import * as React from "react";
import {
  V2Badge,
  V2DrawerSize,
  V2StandardDrawer,
} from "@/v2/shared/components";
import type { DrawerAction } from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2FilterOption } from "@/v2/shared/types/v2-table";
import type {
  InvoiceBranchRef,
  InvoiceDetailMode,
  InvoiceDetailTabKey,
  InvoiceRow,
  UpdateInvoicePayload,
} from "../domain/invoice.types";
import type { InvoiceItemsState } from "../components/organisms/invoice-items-section";
import { buildInvoiceDrawerActions } from "./InvoiceShapeDetailDrawer.actions";
import { EMPTY_INVOICE } from "./InvoiceShapeDetailDrawer.data";
import { useInvoiceShapeDetailDrawer } from "./InvoiceShapeDetailDrawer.hook";
import { useInvoiceDrawerTabs } from "./InvoiceShapeDetailDrawer.tabs";

/** Tab Cấn trừ & liên kết do module cấp. */
export interface InvoiceDrawerNetoffTab {
  content: React.ReactNode;
  /** Nút ở footer khi đang mở tab này. */
  actions?: DrawerAction[];
  /** Còn phiếu nháp chưa cấn: đóng drawer phải hỏi. */
  dirty?: boolean;
}

export interface InvoiceShapeDetailDrawerProps {
  invoice?: InvoiceRow;
  invoiceId?: string;
  loading?: boolean;
  error?: string | null;
  open: boolean;
  onClose: () => void;
  initialTab?: InvoiceDetailTabKey;
  mode?: InvoiceDetailMode;
  branchOptions?: V2FilterOption[];
  branchMap?: ReadonlyMap<string, InvoiceBranchRef>;
  canEdit?: boolean;
  saving?: boolean;
  onSave?: (payload: UpdateInvoicePayload) => Promise<void>;
  /** Không truyền thì không có tab Cấn trừ & liên kết. */
  netoffTab?: InvoiceDrawerNetoffTab;
  /** Mục PDF gốc ở tab Tài liệu (module cấp dữ liệu và hành động). */
  originalPdfSection?: React.ReactNode;
  /** Dòng hàng tải riêng khi `invoice` lấy từ danh sách; bỏ trống thì dùng `invoice.items`. */
  itemsState?: InvoiceItemsState;
  onTabChange?: (tab: string) => void;
}

/** Drawer chi tiết & chỉnh sửa nhanh hóa đơn V2: Thông tin, Dòng hàng, Đối tượng, Tài liệu */
export const InvoiceShapeDetailDrawer: React.FC<
  InvoiceShapeDetailDrawerProps
> = ({
  invoice,
  invoiceId,
  loading = false,
  error = null,
  open,
  onClose,
  initialTab = "info",
  mode = "view",
  branchOptions = [],
  branchMap,
  canEdit = false,
  saving = false,
  onSave,
  netoffTab,
  originalPdfSection,
  itemsState,
  onTabChange,
}) => {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();
  const resolvedInvoice = invoice ?? EMPTY_INVOICE;
  const state = useInvoiceShapeDetailDrawer(
    resolvedInvoice,
    open && Boolean(invoice),
    mode,
    initialTab,
    onSave,
  );
  const builtTabs = useInvoiceDrawerTabs({
    invoice: resolvedInvoice,
    state,
    branchOptions,
    branchMap,
    netoffContent: netoffTab?.content,
    originalPdfSection,
    itemsState,
  });
  const tabs = invoice ? builtTabs : [];
  // Tab Cấn trừ bị ẩn (không có quyền) thì quay về Thông tin, không để trống.
  const activeTab = tabs.some((item) => item.key === state.tab)
    ? state.tab
    : "info";
  const dirty = state.dirty || !!netoffTab?.dirty;
  const editable =
    Boolean(invoice) && canEdit && !!onSave && invoice?.status !== "CANCELLED";
  const startEdit =
    editable && state.drawerMode === "view"
      ? () => {
          state.startEdit();
          onTabChange?.("info");
        }
      : undefined;
  const actions = invoice
    ? buildInvoiceDrawerActions({
        t,
        state: { ...state, tab: activeTab },
        dirty,
        saving,
        mobileEdit: isMobile ? startEdit : undefined,
        netoffActions: netoffTab?.actions,
        onClose,
      })
    : [];
  const number = invoice
    ? `${invoice.serialNo ? `${invoice.serialNo}-` : ""}${invoice.invoiceNo}`
    : "";

  return (
    <V2StandardDrawer
      id={`invoice:${invoice?.id ?? invoiceId ?? ""}`}
      open={open}
      loading={loading}
      error={error}
      mode={state.drawerMode}
      onClose={onClose}
      onToggleEdit={startEdit}
      onCancelEdit={state.drawerMode === "edit" ? state.cancelEdit : undefined}
      confirmOnClose={dirty}
      confirmOnCancelEdit={state.dirty}
      enableMiniView={Boolean(invoice)}
      miniView={
        invoice
          ? {
              docType: "invoice",
              recordId: invoice.id,
              title: number,
              subtitle: invoice.partner,
            }
          : undefined
      }
      title={
        invoice
          ? `${t("v2.invoices.detail.titlePrefix", "Hóa đơn")} ${number}`
          : t("v2.financeInvoiceSync.detail.title", "Chi tiết hóa đơn")
      }
      subtitle={invoice?.partner}
      titleExtra={
        invoice ? (
          <V2Badge variant={state.isPosted ? "success" : "warning"}>
            {state.isPosted
              ? t("v2.invoices.status.posted", "Đã hạch toán")
              : t("v2.invoices.status.unposted", "Chưa hạch toán")}
          </V2Badge>
        ) : undefined
      }
      size={V2DrawerSize.MD}
      tabs={tabs}
      activeTabKey={activeTab}
      onTabChange={(key) => {
        state.setTab(key);
        onTabChange?.(key);
      }}
      actions={actions}
    />
  );
};
