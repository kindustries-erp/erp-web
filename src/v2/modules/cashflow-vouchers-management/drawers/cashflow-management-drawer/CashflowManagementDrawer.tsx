import * as React from "react";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import {
  findV2ScrollParent,
  V2SectionNav,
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
import { CashflowDrawerSummary } from "./CashflowManagementDrawer.summary";
import { buildCashflowDrawerTabs } from "./CashflowManagementDrawer.tabs";
import type { CashflowManagementDrawerProps } from "./CashflowManagementDrawer.type";

/** Drawer một dòng sao kê / sổ quỹ: chi tiết, cấn trừ & liên kết, sơ đồ chứng từ, lịch sử theo tab chính. */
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

  // Vùng cuộn của thân drawer: thanh bước trên header cần biết để theo dõi và cuộn.
  const bodyRef = React.useRef<HTMLDivElement>(null);
  const scrollRootRef = React.useMemo(
    () => ({
      get current() {
        return findV2ScrollParent(bodyRef.current);
      },
    }),
    [],
  );
  const sectionNav = (variant: "header" | "body") =>
    h.steps.length ? (
      <V2SectionNav
        key={h.nav.tab}
        variant={variant}
        items={h.steps}
        ariaLabel={k("stepsLabel")}
        scrollRootRef={scrollRootRef}
      />
    ) : undefined;

  const tabs =
    record &&
    buildCashflowDrawerTabs({
      k,
      record,
      canUpdate: h.canUpdate,
      canReadInvoices: h.canReadInvoices,
      netoff: h.netoff,
      onGoToPartnerEdit: h.edit,
      summary: (
        <CashflowDrawerSummary
          record={record}
          branches={branches}
          labels={h.labels}
        />
      ),
      pane: (content) => (
        <div
          ref={bodyRef}
          className="flex flex-col gap-3"
          data-testid="cashflow-management-drawer"
        >
          {h.isMobile && sectionNav("body")}
          {content}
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
        size={V2DrawerSize.MD}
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
        layout={V2DrawerLayout.ONE_COLUMN}
        headerNav={record && !h.isMobile ? sectionNav("header") : undefined}
        tabs={tabs}
        activeTabKey={h.nav.tab}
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
