import * as React from "react";
import {
  V2Badge,
  V2DrawerSize,
  V2StandardDrawer,
} from "@/v2/shared/components";
import { V2DrawerLayout } from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { InvoiceTaxStatusBadge } from "../components/molecules/invoice-tax-status-badge";
import type { InvoiceDetailTabKey } from "../domain/invoice.types";
import { mainTabOf, subTabOf } from "./invoiceDrawerTabs.rule";
import { buildInvoiceDrawerActions } from "./InvoiceShapeDetailDrawer.actions";
import { EMPTY_INVOICE } from "./InvoiceShapeDetailDrawer.data";
import { useInvoiceShapeDetailDrawer } from "./InvoiceShapeDetailDrawer.hook";
import { useInvoiceDrawerTabs } from "./InvoiceShapeDetailDrawer.tabs";
import type { InvoiceShapeDetailDrawerProps } from "./InvoiceShapeDetailDrawer.type";

export type * from "./InvoiceShapeDetailDrawer.type";

/** Drawer hóa đơn V2: hai cột, ba tab chính (Chi tiết, theo đối tác, Lịch sử) và tab con. */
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
  panels,
  menuItems,
  originalPdfSection,
  itemsState,
  onTabChange,
  onOpenInvoice,
  matching,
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
  // Tab con hoặc tab chính bị ẩn (thiếu quyền, module không cấp) thì về Chi tiết hóa đơn.
  const hidden =
    (subTabOf(state.tab) === "accounting" && !panels?.accounting) ||
    (subTabOf(state.tab) === "linked" && !panels?.traceability && !netoffTab) ||
    (state.tab === "history" && !panels?.history);
  const visibleTab = hidden ? "info" : state.tab;
  const activeTab =
    (visibleTab === "partnerLines" && !panels?.partnerLines) ||
    (visibleTab === "partnerDebt" && !panels?.partnerDebt)
      ? "partner"
      : visibleTab;
  const changeTab = (next: InvoiceDetailTabKey) => {
    state.setTab(next);
    onTabChange?.(next);
  };
  const builtTabs = useInvoiceDrawerTabs({
    invoice: resolvedInvoice,
    state,
    tab: activeTab,
    onTabChange: changeTab,
    branchOptions,
    branchMap,
    netoffTab,
    panels,
    originalPdfSection,
    itemsState,
    onOpenInvoice,
    matching,
  });
  const tabs = invoice ? builtTabs : [];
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
  const isOut = invoice?.direction === "OUT";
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
          ? `${isOut ? t("v2.invoices.detail.titleOut", "Hóa đơn bán ra") : t("v2.invoices.detail.titleIn", "Hóa đơn mua vào")}: ${invoice.invoiceNo}`
          : t("v2.financeInvoiceSync.detail.title", "Chi tiết hóa đơn")
      }
      subtitle={
        invoice?.partner
          ? `${isOut ? t("v2.invoices.detail.partyRole.customer", "Khách hàng") : t("v2.invoices.detail.partyRole.supplier", "Nhà cung cấp")}: ${invoice.partner}`
          : undefined
      }
      titleExtra={
        invoice ? (
          <span className="inline-flex items-center gap-1.5">
            <InvoiceTaxStatusBadge invoice={invoice} />
            <V2Badge variant={state.isPosted ? "success" : "warning"}>
              {state.isPosted
                ? t("v2.invoices.status.posted", "Đã hạch toán")
                : t("v2.invoices.status.unposted", "Chưa hạch toán")}
            </V2Badge>
          </span>
        ) : undefined
      }
      size={V2DrawerSize.XL}
      layout={V2DrawerLayout.TWO_COLUMNS}
      collapsibleRightPanel
      isRightPanelCollapsed={state.sideCollapsed}
      onRightPanelCollapseChange={state.setSideCollapsed}
      tabs={tabs}
      activeTabKey={mainTabOf(activeTab)}
      onTabChange={(key) => {
        changeTab(
          key === "partner" || key === "history" ? key : state.detailTab,
        );
      }}
      actions={actions}
      actionDropdownItems={invoice ? menuItems : undefined}
      actionDropdownTriggerLabel={t(
        "v2.invoices.actionGroups.actions",
        "Thao tác",
      )}
    />
  );
};
