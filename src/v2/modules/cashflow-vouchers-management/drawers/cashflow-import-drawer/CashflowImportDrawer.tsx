import * as React from "react";
import {
  V2StandardDrawer,
  type DrawerAction,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2PermissionChecker } from "@/v2/shared/hooks/useV2HasPermission";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { CashflowImportResult } from "../../components/molecules/cashflow-import-result";
import { CashflowImportAccount } from "./CashflowImportDrawer.account";
import { CashflowImportForm } from "./CashflowImportDrawer.form";
import { CashflowImportHistoryTab } from "./CashflowImportDrawer.history";
import {
  useCashflowImportDrawer,
  type CashflowImportDrawerProps,
} from "./CashflowImportDrawer.hook";
import {
  CashflowImportFileDrawer,
  type CashflowImportFileTarget,
} from "./CashflowImportFileDrawer";

const RESOURCE = {
  BANK: V2ErpResource.BANK_STATEMENTS,
  CASH: V2ErpResource.CASH_STATEMENTS,
} as const;

/** Drawer import sao kê NH hoặc sổ quỹ: tab Import (chọn tệp, kiểm tra, ghi) và tab Lịch sử. */
export function CashflowImportDrawer(props: CashflowImportDrawerProps) {
  const { sourceType, open, onClose } = props;
  const state = useCashflowImportDrawer(props);
  const can = useV2PermissionChecker();
  const canRollback = can({
    collection: RESOURCE[sourceType],
    action: V2ErpAction.DELETE,
  });
  const [tab, setTab] = React.useState("import");
  const [viewing, setViewing] = React.useState<CashflowImportFileTarget | null>(
    null,
  );
  React.useEffect(() => {
    if (open) setTab("import");
    else setViewing(null);
  }, [open]);

  const k = (key: string, options?: Record<string, unknown>) =>
    state.t(`v2.cashflowManagement.import.${key}`, options);
  const busy = state.checking || state.importing;
  const { preview } = state;

  const checkAction: DrawerAction = {
    label: k(state.checking ? "checking" : preview ? "recheck" : "check"),
    onClick: () => void state.check(),
    loading: state.checking,
    disabled: !state.canCheck || busy,
    ...(preview ? { variant: "outline" } : { primary: true }),
  };
  const importAction: DrawerAction = {
    label: state.importing
      ? k("importing")
      : k("submitCount", { count: state.importCount }),
    onClick: () => void state.submit(),
    primary: true,
    loading: state.importing,
    disabled: !state.canSubmit || busy,
  };
  const cancelAction: DrawerAction = {
    label: state.t("v2.common.cancel", "Hủy"),
    onClick: onClose,
    variant: "outline",
    disabled: state.importing,
  };
  const actions =
    state.result || tab === "history"
      ? []
      : [cancelAction, checkAction, ...(preview ? [importAction] : [])];

  return (
    <>
      <V2StandardDrawer
        id="cashflow-import"
        open={open}
        onClose={onClose}
        mode="edit"
        title={k(`title.${sourceType}`)}
        layout="1-column"
        size="lg"
        loading={state.loading}
        confirmOnClose={state.dirty && !state.result}
        tabs={[
          { key: "import", label: k("tabs.import") },
          { key: "history", label: k("tabs.history") },
        ]}
        activeTabKey={tab}
        onTabChange={setTab}
        actions={actions}
      >
        <CashflowImportAccount
          state={state}
          sourceType={sourceType}
          disabled={busy || state.rolling}
        />
        {tab === "history" ? (
          <CashflowImportHistoryTab
            key={state.accountId}
            sourceType={sourceType}
            accountId={state.accountId}
            canRollback={canRollback}
            onOpenFile={setViewing}
            onRolledBack={state.forgetBatch}
          />
        ) : state.result ? (
          <CashflowImportResult
            result={state.result}
            rolling={state.rolling}
            canRollback={canRollback}
            onRollback={() => void state.rollback()}
            onClose={onClose}
          />
        ) : (
          <CashflowImportForm
            state={state}
            sourceType={sourceType}
            onOpenFile={setViewing}
          />
        )}
      </V2StandardDrawer>
      <CashflowImportFileDrawer
        target={viewing}
        onClose={() => setViewing(null)}
      />
    </>
  );
}
