import type * as React from "react";
import { openFinanceReconciliation } from "@/v2/core/cashflow-vouchers";
import {
  ReconciliationHistoryPanel,
  ReconciliationPeriods,
  ReconciliationSessions,
  ReconciliationTextScope,
  periodTitle,
  scopedReconciliationText,
} from "@/v2/core/reconciliation";
import {
  DrawerSection,
  V2StandardDrawer,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import type { CashflowSourceType } from "../../api/dtos/cashflowManagement.dto";
import { FINANCE_RECON_TEXT_SCOPE } from "../../financeReconciliation.locale";
import { useFinanceReconSessions } from "../../hooks/useFinanceReconSessions";
import { useFinanceReconTabSync } from "../../hooks/useFinanceReconSync";
import { useReconciliationFinancePort } from "../../hooks/useReconciliationFinancePort";

export interface ReconciliationFinanceDrawerProps {
  open: boolean;
  sourceType: CashflowSourceType;
  /** Quyền sửa nguồn: hoàn tác được lần ghi cũ. */
  canUpdate: boolean;
  onClose: () => void;
}

const DrawerBody: React.FC<
  Pick<ReconciliationFinanceDrawerProps, "sourceType" | "canUpdate">
> = ({ sourceType, canUpdate }) => {
  const { t } = useV2Translation();
  const k = scopedReconciliationText(t, FINANCE_RECON_TEXT_SCOPE);
  const { isMobile } = useViewport();
  const port = useReconciliationFinancePort(sourceType);
  const sessions = useFinanceReconSessions();
  useFinanceReconTabSync();
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <DrawerSection title={k("drawer.pickPeriod")}>
        <V2Text color="muted" className="mb-2">
          {k(isMobile ? "drawer.mobileHint" : "drawer.pickHint")}
        </V2Text>
        <ReconciliationPeriods
          onOpen={(period) =>
            openFinanceReconciliation({ sourceType, ...period })
          }
        />
      </DrawerSection>
      <DrawerSection title={k("drawer.inProgress")}>
        <ReconciliationSessions
          isError={sessions.isError}
          onRetry={() => void sessions.refetch()}
          items={sessions.data?.map(({ id, filled, savedAt, ...scope }) => ({
            id,
            filled,
            savedAt,
            title: k("drawer.sessionTitle", {
              source: k(`sources.${scope.sourceType}`),
              period: periodTitle(scope.dateFrom, scope.dateTo, k),
            }),
            onOpen: () => openFinanceReconciliation(scope),
          }))}
        />
      </DrawerSection>
      <DrawerSection title={k("drawer.history")}>
        <ReconciliationHistoryPanel port={port} canRevert={canUpdate} />
      </DrawerSection>
    </div>
  );
};

/** Cửa vào đối soát dòng tiền với hóa đơn: chọn kỳ, làm tiếp kỳ đang điền dở, xem và hoàn tác các lần ghi. */
export const ReconciliationFinanceDrawer: React.FC<
  ReconciliationFinanceDrawerProps
> = ({ open, onClose, ...body }) => {
  const { t } = useV2Translation();
  return (
    <V2StandardDrawer
      open={open}
      onClose={onClose}
      mode="view"
      title={t(`${FINANCE_RECON_TEXT_SCOPE}.button`)}
      layout="1-column"
      size="lg"
    >
      {open && (
        <ReconciliationTextScope.Provider value={FINANCE_RECON_TEXT_SCOPE}>
          <DrawerBody {...body} />
        </ReconciliationTextScope.Provider>
      )}
    </V2StandardDrawer>
  );
};
ReconciliationFinanceDrawer.displayName = "ReconciliationFinanceDrawer";
