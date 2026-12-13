import * as React from "react";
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
import {
  CashflowDrawerHistoryPanel,
  CashflowDrawerLinksPanel,
  CashflowDrawerNetoffPanel,
} from "./CashflowManagementDrawer.panels";
import { CashflowDrawerSummary } from "./CashflowManagementDrawer.summary";
import type { CashflowManagementDrawerProps } from "./CashflowManagementDrawer.type";

/** Drawer một dòng sao kê / sổ quỹ: thông tin bên trái, cấn trừ, liên kết, lịch sử theo tab. */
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
  const nav = useCashflowDrawerNav(record, canReadInvoices);
  const stopEditing = React.useCallback(() => setEditingId(null), []);
  const close = () => {
    setEditingId(null);
    onClose();
  };
  const k = (key: string, v?: Record<string, unknown>) =>
    t(`v2.cashflowManagement.drawer.${key}`, v);

  const tabs = record && [
    ...(canReadInvoices
      ? [
          {
            key: "netoff",
            label: k("tabNetoff"),
            rightPanel: (
              <CashflowDrawerNetoffPanel
                record={record}
                canUpdate={canUpdate}
              />
            ),
          },
        ]
      : []),
    {
      key: "links",
      label: k("tabLinks"),
      rightPanel: (
        <CashflowDrawerLinksPanel
          record={record}
          canUpdate={canUpdate}
          canReadInvoices={canReadInvoices}
        />
      ),
    },
    ...(canReadInvoices
      ? [
          {
            key: "history",
            label: k("tabHistory"),
            rightPanel: <CashflowDrawerHistoryPanel recordId={record.id} />,
          },
        ]
      : []),
  ];
  const sectionNav = (variant: "header" | "body") => (
    <V2SectionNav
      variant={variant}
      items={nav.items}
      activeKey={nav.step}
      onSelect={nav.onSelect}
      ariaLabel={k("stepsLabel")}
    />
  );

  return (
    <V2StandardDrawer
      id="cashflow-management"
      open={!!recordId}
      onClose={close}
      confirmOnClose={dirty}
      onToggleEdit={
        canUpdate && record && !editing
          ? () => setEditingId(record.id)
          : undefined
      }
      title={k("title", {
        code: record?.referenceNumber || record?.voucherCode || "",
      })}
      size={V2DrawerSize.LG}
      mode={editing ? V2DrawerMode.EDIT : V2DrawerMode.VIEW}
      layout={V2DrawerLayout.TWO_COLUMNS}
      wideRightPanel
      headerNav={record && !isMobile ? sectionNav("header") : undefined}
      tabs={tabs}
      activeTabKey={nav.tab}
      onTabChange={nav.onTabChange}
      loading={detail.isLoading}
      error={detail.error ? k("loadError") : null}
    >
      {record && (
        <div
          className="flex flex-col gap-3"
          data-testid="cashflow-management-drawer"
        >
          {isMobile && sectionNav("body")}
          <CashflowDrawerSummary
            record={record}
            branches={branches ?? []}
            editing={editing}
            onDirtyChange={setDirty}
            onDone={stopEditing}
          />
        </div>
      )}
    </V2StandardDrawer>
  );
};
CashflowManagementDrawer.displayName = "CashflowManagementDrawer";
