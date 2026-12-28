import * as React from "react";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import {
  V2SectionNav,
  V2SectionNavVariant,
} from "@/v2/shared/components/molecules/v2-section-nav";
import {
  V2DrawerLayout,
  V2DrawerMode,
  V2DrawerSize,
  V2StandardDrawer,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../cashflowManagement.locale";
import { useCashflowBranchOptionsQuery } from "../../api/queries/useCashflowBranchOptionsQuery";
import { useCashflowManagementDrawer } from "./CashflowManagementDrawer.hook";
import {
  CashflowDrawerEditMain,
  CashflowDrawerEditParty,
} from "./CashflowManagementDrawer.edit";
import { CashflowDrawerSide } from "./CashflowManagementDrawer.side";
import { CashflowDrawerView } from "./CashflowManagementDrawer.view";
import { buildCashflowDrawerTabs } from "./CashflowManagementDrawer.tabs";
import type { CashflowManagementDrawerProps } from "./CashflowManagementDrawer.type";

/** Drawer hai cột của một dòng sao kê / sổ quỹ: Chi tiết (có tab con) và Lịch sử; sửa dùng chung form tạo. */
export const CashflowManagementDrawer: React.FC<
  CashflowManagementDrawerProps
> = ({ recordId, initialTab, initialMode, onClose }) => {
  const { t } = useV2Translation();
  const branches = useCashflowBranchOptionsQuery().data ?? [];
  const h = useCashflowManagementDrawer(
    recordId,
    onClose,
    initialTab,
    initialMode,
  );
  const { record } = h;
  const k = (key: string, v?: Record<string, unknown>) =>
    t(`v2.cashflowManagement.drawer.${key}`, v);
  const f = (key: string) => t(`v2.cashflowManagement.form.${key}`);

  const editing = h.nav.main === "detail" && !!h.form;
  const sectionNav = (variant: V2SectionNavVariant) => (
    <V2SectionNav
      variant={variant}
      items={h.formNav.items}
      ariaLabel={t("v2.cashflowManagement.voucherForm.sectionNav")}
      scrollRootRef={h.formNav.scrollRootRef}
    />
  );

  const tabs =
    record &&
    buildCashflowDrawerTabs({
      k,
      recordId: record.id,
      isCash: record.sourceType === "CASH",
      canReadInvoices: h.canReadInvoices,
      side: h.form ? (
        <CashflowDrawerEditParty
          key={record.id}
          record={record}
          form={h.form}
          labels={h.labels}
        />
      ) : (
        <CashflowDrawerSide
          record={record}
          branches={branches}
          source={h.canReadInvoices ? h.netoff.detail.data?.source : undefined}
        />
      ),
      main: (
        <div
          ref={h.formNav.bodyRef}
          className="flex flex-col gap-3"
          data-testid="cashflow-management-drawer"
        >
          {h.isMobile && editing && sectionNav(V2SectionNavVariant.BODY)}
          {h.form ? (
            <CashflowDrawerEditMain
              record={record}
              form={h.form}
              labels={h.labels}
              branches={branches}
            />
          ) : (
            <CashflowDrawerView
              record={record}
              nav={h.nav}
              netoff={h.netoff}
              canUpdate={h.canUpdate}
              canReadInvoices={h.canReadInvoices}
              attachmentCount={h.attachmentCount}
              onGoToPartnerEdit={h.edit}
            />
          )}
        </div>
      ),
    });

  return (
    <>
      <V2StandardDrawer
        id="cashflow-management"
        open={!!recordId}
        onClose={h.close}
        confirmOnClose={h.dirty}
        onToggleEdit={h.edit}
        title={k("title", {
          code: record?.referenceNumber || record?.voucherCode || "",
        })}
        size={V2DrawerSize.XL}
        enableFullscreen
        enableMiniView={Boolean(record)}
        miniView={
          record
            ? {
                docType: "cashflow_management",
                recordId: record.id,
                title: record.referenceNumber || record.voucherCode,
                subtitle:
                  record.partnerMasterName ||
                  record.partnerName ||
                  record.correspondentName ||
                  undefined,
                statusLabel: record.netoffStatus ?? record.status,
                onOpenFull: () => h.nav.onTabChange(h.nav.tab),
              }
            : undefined
        }
        mode={h.labels.editing ? V2DrawerMode.EDIT : V2DrawerMode.VIEW}
        layout={V2DrawerLayout.TWO_COLUMNS}
        collapsibleRightPanel
        headerNav={
          editing && !h.isMobile
            ? sectionNav(V2SectionNavVariant.HEADER)
            : undefined
        }
        tabs={tabs}
        activeTabKey={h.nav.main}
        onTabChange={h.nav.onTabChange}
        actions={h.actions}
        loading={h.detail.isLoading}
        error={h.detail.error ? k("loadError") : null}
      />
      <V2ConfirmModal
        open={h.discarding}
        onOpenChange={(open) => !open && h.cancelDiscard()}
        title={f("discardTitle")}
        message={f("discardMessage")}
        confirmLabel={f("discard")}
        cancelLabel={f("keep")}
        variant="danger"
        className="z-[700]"
        overlayClassName="z-[699]"
        onConfirm={h.discard}
        onCancel={h.cancelDiscard}
      />
    </>
  );
};
CashflowManagementDrawer.displayName = "CashflowManagementDrawer";
