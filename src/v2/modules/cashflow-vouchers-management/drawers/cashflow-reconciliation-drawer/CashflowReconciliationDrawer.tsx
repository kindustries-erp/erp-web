import * as React from "react";
import { ReconciliationPanel } from "@/v2/core/reconciliation";
import { V2StandardDrawer } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../cashflowManagement.locale";
import type { CashflowSourceType } from "../../api/dtos/cashflowManagement.dto";
import { useCashflowAccountRowsQuery } from "../../api/queries/useCashflowManagementQueries";
import { toExportAccounts } from "../cashflow-export-drawer/CashflowExportDrawer.helper";
import { useCashflowReconciliationPort } from "./useCashflowReconciliationPort";

export interface CashflowReconciliationDrawerProps {
  open: boolean;
  sourceType: CashflowSourceType;
  /** Tài khoản/sổ quỹ đang lọc ở bảng. */
  defaultAccountId: string | null;
  canUpdate: boolean;
  onClose: () => void;
}

const pad = (n: number) => String(n).padStart(2, "0");
const toDay = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** Đối chiếu sao kê/sổ quỹ với số đang cấn bằng file Excel. */
export const CashflowReconciliationDrawer: React.FC<
  CashflowReconciliationDrawerProps
> = ({ open, sourceType, defaultAccountId, canUpdate, onClose }) => {
  const { t } = useV2Translation();
  const port = useCashflowReconciliationPort(sourceType);
  const accounts = useCashflowAccountRowsQuery(sourceType, open);
  const options = React.useMemo(
    () =>
      toExportAccounts(accounts.data ?? []).map((account) => ({
        value: account.id,
        label:
          account.name ??
          [account.bankCode, account.accountNumber, account.accountName]
            .filter(Boolean)
            .join(" "),
      })),
    [accounts.data],
  );
  const today = new Date();

  return (
    <V2StandardDrawer
      open={open}
      onClose={onClose}
      mode="view"
      title={t(`v2.cashflowManagement.reconciliation.title.${sourceType}`)}
      layout="1-column"
      size="lg"
      actions={[]}
    >
      <ReconciliationPanel
        key={sourceType}
        port={port}
        canUpdate={canUpdate}
        accounts={options}
        defaultAccountId={defaultAccountId}
        defaultFrom={toDay(new Date(today.getFullYear(), today.getMonth(), 1))}
        defaultTo={toDay(today)}
      />
    </V2StandardDrawer>
  );
};
CashflowReconciliationDrawer.displayName = "CashflowReconciliationDrawer";
