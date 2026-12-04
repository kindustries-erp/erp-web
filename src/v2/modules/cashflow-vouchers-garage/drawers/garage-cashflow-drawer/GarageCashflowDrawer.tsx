import * as React from "react";
import {
  CashflowAllocationList,
  CashflowDuplicateModal,
  CashflowVoucherInfo,
  cashflowVoucherCommands,
} from "@/v2/core/cashflow-vouchers";
import {
  GarageCaseVoucherForm,
  GarageCaseVoucherWarningBadge,
} from "@/v2/core/cases-garage";
import {
  V2DrawerLayout,
  V2DrawerMode,
  V2DrawerSize,
  V2StandardDrawer,
  type DrawerAction,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import "../../garageCashflow.locale";
import { GarageCashflowCasePicker } from "../garage-cashflow-case-picker";
import { useGarageCashflowDrawer } from "./GarageCashflowDrawer.hook";
import {
  GarageCashflowDrawerMode as Mode,
  GarageCashflowDrawerTab as Tab,
  type GarageCashflowDrawerProps,
} from "./GarageCashflowDrawer.type";

/** Drawer phiếu thu chi garage: xem (Chi tiết / Trừ công nợ), tạo, sửa. */
export const GarageCashflowDrawer: React.FC<GarageCashflowDrawerProps> = (
  props,
) => {
  const ctl = useGarageCashflowDrawer(props);
  const { t, mode, record, form } = ctl;
  const viewing = mode === Mode.VIEW;
  const k = (key: string, v?: Record<string, unknown>) =>
    t(`v2.garageCashflow.drawer.${key}`, v);
  const code = record?.voucherCode;
  const title =
    mode === Mode.CREATE
      ? k("createTitle")
      : k(viewing ? "viewTitle" : "editTitle", { code: code ?? "" });
  const canEdit =
    viewing &&
    props.canUpdate &&
    !!record &&
    cashflowVoucherCommands(record.status).canEdit;

  const actions: DrawerAction[] = viewing
    ? []
    : [
        {
          label: k("close"),
          variant: "outline",
          onClick: props.onClose,
          disabled: ctl.saving,
        },
        {
          label: k("save"),
          variant: "primary",
          loading: ctl.saving,
          onClick: () => void ctl.save(),
        },
      ];
  const tabs = viewing
    ? [
        { key: Tab.DETAIL, label: k("tabDetail") },
        { key: Tab.ALLOCATIONS, label: k("tabAllocations") },
      ]
    : undefined;

  const body = (() => {
    if (!viewing)
      return (
        <GarageCaseVoucherForm
          context={form.context}
          draft={form.draft}
          onChange={form.setDraft}
          errors={form.errors}
          submitError={ctl.submitError}
          disabled={ctl.saving}
          lockType={mode === Mode.EDIT}
          showLicensePlate
          caseSlot={
            <GarageCashflowCasePicker
              value={form.picked}
              onChange={form.pickCase}
              disabled={ctl.saving}
            />
          }
        />
      );
    if (!record) return null;
    if (ctl.tab === Tab.ALLOCATIONS)
      return (
        <CashflowAllocationList
          rows={ctl.allocations.data}
          loading={ctl.allocations.isLoading}
          error={ctl.allocations.isError}
          hasCase={!!record.caseId}
        />
      );
    return (
      <CashflowVoucherInfo
        record={record}
        caseCode={ctl.caseCode}
        warningSlot={<GarageCaseVoucherWarningBadge codes={record.warnings} />}
      />
    );
  })();

  return (
    <>
      <V2StandardDrawer
        id={`garage-cashflow-${record?.id ?? "new"}-${mode}`}
        open={!!props.state}
        onClose={props.onClose}
        title={title}
        size={V2DrawerSize.MD}
        mode={viewing ? V2DrawerMode.VIEW : V2DrawerMode.EDIT}
        layout={V2DrawerLayout.ONE_COLUMN}
        loading={ctl.loading}
        error={ctl.loadError ? k("loadError") : null}
        tabs={tabs}
        activeTabKey={ctl.tab}
        onTabChange={(key) => ctl.setTab(key as Tab)}
        onToggleEdit={
          canEdit
            ? () => props.onModeChange({ mode: Mode.EDIT, recordId: record.id })
            : undefined
        }
        actions={actions}
      >
        <div
          className="flex flex-col gap-3"
          data-testid="garage-cashflow-drawer"
        >
          {body}
        </div>
      </V2StandardDrawer>
      <CashflowDuplicateModal
        result={ctl.duplicates}
        saving={ctl.saving}
        onSaveAnyway={() => void ctl.saveAnyway()}
        onBack={ctl.closeDuplicates}
      />
    </>
  );
};
GarageCashflowDrawer.displayName = "GarageCashflowDrawer";
