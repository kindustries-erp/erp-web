import * as React from "react";
import { V2Text } from "@/v2/shared/components";
import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import {
  V2DrawerLayout,
  V2DrawerMode,
  V2DrawerSize,
  V2StandardDrawer,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2InfoHint } from "@/v2/shared/components/molecules/v2-info-hint";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import "../../cashflowManagement.locale";
import { useCashflowBranchOptionsQuery } from "../../api/queries/useCashflowBranchOptionsQuery";
import { useCashflowManagementDetailQuery } from "../../api/queries/useCashflowManagementQueries";
import { CashflowDrawerInvoices } from "./CashflowManagementDrawer.invoices";
import { CashflowLabelEditor } from "./CashflowManagementDrawer.labels";
import { CashflowDrawerNetoff } from "./CashflowManagementDrawer.netoff";
import {
  buildCashflowInfoRows,
  buildCashflowLabelRows,
} from "./CashflowManagementDrawer.rows";
import type { CashflowManagementDrawerProps } from "./CashflowManagementDrawer.type";

/** Drawer một dòng sao kê / sổ quỹ. */
export const CashflowManagementDrawer: React.FC<
  CashflowManagementDrawerProps
> = ({ recordId, onClose }) => {
  const { t } = useV2Translation();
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
  const stopEditing = React.useCallback(() => setEditingId(null), []);
  const close = () => {
    setEditingId(null);
    onClose();
  };
  const k = (key: string, v?: Record<string, unknown>) =>
    t(`v2.cashflowManagement.drawer.${key}`, v);
  const hint = (key: string, section: string) => (
    <V2InfoHint
      content={t(`v2.cashflowManagement.${key}`)}
      ariaLabel={t("v2.cashflowManagement.drawer.hintLabel", { section })}
      title={section}
      data-testid={`cashflow-hint-${key.split(".")[0]}`}
    />
  );
  const branchNames = (record?.branchIds ?? [])
    .map((id) => branches?.find((b) => b.value === id)?.label)
    .filter(Boolean)
    .join(", ");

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
      size={V2DrawerSize.MD}
      mode={editing ? V2DrawerMode.EDIT : V2DrawerMode.VIEW}
      layout={V2DrawerLayout.ONE_COLUMN}
      loading={detail.isLoading}
      error={detail.error ? k("loadError") : null}
    >
      {record && (
        <div
          className="flex flex-col gap-3"
          data-testid="cashflow-management-drawer"
        >
          <DrawerSection title={k("info")}>
            <V2DrawerRowList rows={buildCashflowInfoRows(t, record)} />
          </DrawerSection>
          <DrawerSection
            title={k("labels")}
            titleExtra={hint("drawer.labelsHint", k("labels"))}
          >
            {editing ? (
              <CashflowLabelEditor
                key={record.id}
                record={record}
                branchOptions={branches ?? []}
                onDirtyChange={setDirty}
                onDone={stopEditing}
              />
            ) : (
              <V2DrawerRowList
                rows={buildCashflowLabelRows(t, record, branchNames)}
              />
            )}
          </DrawerSection>
          {canReadInvoices && (
            <DrawerSection
              title={t("v2.cashflowManagement.netoff.title")}
              titleExtra={hint(
                "netoff.hint",
                t("v2.cashflowManagement.netoff.title"),
              )}
            >
              <CashflowDrawerNetoff
                key={record.id}
                recordId={record.id}
                canUpdate={canUpdate}
              />
            </DrawerSection>
          )}
          <DrawerSection
            title={t("v2.cashflowManagement.links.title")}
            count={
              record.linkedInvoices.filter(
                (i) => !canReadInvoices || i.kind === "LINK",
              ).length
            }
            titleExtra={hint(
              "links.hint",
              t("v2.cashflowManagement.links.title"),
            )}
          >
            <CashflowDrawerInvoices
              key={record.id}
              record={record}
              canUpdate={canUpdate}
              canReadInvoices={canReadInvoices}
            />
          </DrawerSection>
          {record.linkedGarageVouchers.length > 0 && (
            <DrawerSection
              title={k("garage")}
              count={record.linkedGarageVouchers.length}
            >
              {record.linkedGarageVouchers.map((v) => (
                <V2Text key={v.id} as="p">
                  {[v.voucherCode, v.licensePlate, v.partnerName]
                    .filter(Boolean)
                    .join(" · ")}{" "}
                  — {formatAmount(v.amount)}
                </V2Text>
              ))}
            </DrawerSection>
          )}
        </div>
      )}
    </V2StandardDrawer>
  );
};
CashflowManagementDrawer.displayName = "CashflowManagementDrawer";
