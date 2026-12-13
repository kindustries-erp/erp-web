import * as React from "react";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { V2SectionNav } from "@/v2/shared/components/molecules/v2-section-nav";
import {
  V2DrawerLayout,
  V2DrawerMode,
  V2DrawerSize,
  V2StandardDrawer,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../cashflowManagement.locale";
import { useCashflowBranchOptionsQuery } from "../../api/queries/useCashflowBranchOptionsQuery";
import { useCashflowManagementDetailQuery } from "../../api/queries/useCashflowManagementQueries";
import { useCashflowDrawerNav } from "./CashflowManagementDrawer.nav.hook";
import { CashflowDrawerSummary } from "./CashflowManagementDrawer.summary";
import { buildCashflowDrawerTabs } from "./CashflowManagementDrawer.tabs";
import type { CashflowManagementDrawerProps } from "./CashflowManagementDrawer.type";

/** Drawer một dòng sao kê / sổ quỹ: chi tiết, cấn trừ & liên kết, lịch sử theo tab chính. */
export const CashflowManagementDrawer: React.FC<
  CashflowManagementDrawerProps
> = ({ recordId, onClose }) => {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();
  const detail = useCashflowManagementDetailQuery(recordId);
  const branches = useCashflowBranchOptionsQuery().data;
  const record = detail.data;
  // Chế độ sửa gắn với id: chuyển sang dòng khác thì tự về chế độ xem.
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [dirty, setDirty] = React.useState(false);
  const editing = !!recordId && editingId === recordId;
  const canUpdate = useV2HasPermission({
    collection:
      record?.sourceType === "CASH"
        ? V2ErpResource.CASH_STATEMENTS
        : V2ErpResource.BANK_STATEMENTS,
    action: V2ErpAction.UPDATE,
  });
  const canReadInvoices = useV2HasPermission({
    collection: V2ErpResource.INVOICES,
    action: V2ErpAction.READ,
  });
  const nav = useCashflowDrawerNav(record, canReadInvoices, dirty);
  const stopEditing = React.useCallback(() => setEditingId(null), []);
  const close = () => {
    setEditingId(null);
    onClose();
  };
  const k = (key: string, v?: Record<string, unknown>) =>
    t(`v2.cashflowManagement.drawer.${key}`, v);

  const sectionNav = (variant: "header" | "body") => (
    <V2SectionNav
      variant={variant}
      items={nav.items}
      activeKey={nav.step}
      onSelect={nav.onSelect}
      ariaLabel={k("stepsLabel")}
    />
  );

  const f = (key: string) => t(`v2.cashflowManagement.form.${key}`);
  const tabs =
    record &&
    buildCashflowDrawerTabs({
      k,
      record,
      canUpdate,
      canReadInvoices,
      summary: (
        <CashflowDrawerSummary
          record={record}
          branches={branches ?? []}
          editing={editing}
          onDirtyChange={setDirty}
          onDone={stopEditing}
        />
      ),
      pane: (content) => (
        <div
          ref={nav.bodyRef}
          className="flex flex-col gap-3"
          data-testid="cashflow-management-drawer"
        >
          {isMobile && sectionNav("body")}
          {content}
        </div>
      ),
    });

  return (
    <>
      <V2StandardDrawer
        id="cashflow-management"
        open={!!recordId}
        onClose={close}
        confirmOnClose={dirty}
        onToggleEdit={
          canUpdate && record && !editing
            ? () => {
                nav.openDetail();
                setEditingId(record.id);
              }
            : undefined
        }
        title={k("title", {
          code: record?.referenceNumber || record?.voucherCode || "",
        })}
        size={V2DrawerSize.MD}
        enableFullscreen
        mode={editing ? V2DrawerMode.EDIT : V2DrawerMode.VIEW}
        layout={V2DrawerLayout.ONE_COLUMN}
        headerNav={record && !isMobile ? sectionNav("header") : undefined}
        tabs={tabs}
        activeTabKey={nav.tab}
        onTabChange={nav.onTabChange}
        loading={detail.isLoading}
        error={detail.error ? k("loadError") : null}
      />
      <V2ConfirmModal
        open={nav.leaving}
        onOpenChange={(open) => !open && nav.cancelLeave()}
        title={f("discardTitle")}
        message={f("discardMessage")}
        confirmLabel={f("discard")}
        cancelLabel={f("keep")}
        variant="danger"
        className="z-[700]"
        overlayClassName="z-[699]"
        onConfirm={() => {
          stopEditing();
          nav.confirmLeave();
        }}
        onCancel={nav.cancelLeave}
      />
    </>
  );
};
CashflowManagementDrawer.displayName = "CashflowManagementDrawer";
