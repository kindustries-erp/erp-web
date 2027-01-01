import type * as React from "react";
import {
  ReconciliationSessions,
  scopedReconciliationText,
} from "@/v2/core/reconciliation";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageReconScope } from "../../domain/caseReconciliation.type";
import {
  sessionScope,
  sessionTitle,
} from "../../domain/garageReconPeriod.rule";
import { useGarageReconSessions } from "../../hooks/useGarageReconSessions";
import { GARAGE_RECON_TEXT_SCOPE } from "../../hooks/useReconciliationGaragePort";
import "../../reconciliationGarage.locale";

export interface GarageReconSessionsProps {
  onOpen: (scope: GarageReconScope) => void;
}

/** Các kỳ hoặc phiếu dịch vụ còn ô đã điền mà chưa ghi. */
export const GarageReconSessions: React.FC<GarageReconSessionsProps> = ({
  onOpen,
}) => {
  const { t } = useV2Translation();
  const k = scopedReconciliationText(t, GARAGE_RECON_TEXT_SCOPE);
  const { data, isError, refetch } = useGarageReconSessions();
  return (
    <ReconciliationSessions
      isError={isError}
      onRetry={() => void refetch()}
      items={data?.flatMap((session) => {
        const scope = sessionScope(session);
        return scope
          ? [
              {
                ...session,
                title: sessionTitle(session, k),
                onOpen: () => onOpen(scope),
              },
            ]
          : [];
      })}
    />
  );
};
GarageReconSessions.displayName = "GarageReconSessions";
