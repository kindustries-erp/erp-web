import type * as React from "react";
import { V2Button, V2Loading, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import type { GarageReconScope } from "../../domain/caseReconciliation.type";
import {
  sessionScope,
  sessionTitle,
} from "../../domain/garageReconPeriod.rule";
import { useGarageReconSessions } from "../../hooks/useGarageReconSessions";
import "../../reconciliationGarage.locale";

export interface GarageReconSessionsProps {
  onOpen: (scope: GarageReconScope) => void;
}

const savedText = (at: string) =>
  new Date(at).toLocaleString("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  });

/** Các kỳ hoặc phiếu còn ô đã điền mà chưa ghi, bấm để làm tiếp. */
export const GarageReconSessions: React.FC<GarageReconSessionsProps> = ({
  onOpen,
}) => {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();
  const k = (key: string, vars?: Record<string, unknown>) =>
    t(`v2.reconciliationGarage.${key}`, vars);
  const { data, isPending, isError, refetch } = useGarageReconSessions();

  if (isPending) return <V2Loading size="sm" />;
  if (isError) {
    return (
      <div className="flex items-center justify-between gap-2">
        <V2Text color="muted">{k("drawer.sessionsError")}</V2Text>
        <V2Button size="sm" variant="outline" onClick={() => void refetch()}>
          {k("drawer.retry")}
        </V2Button>
      </div>
    );
  }
  const rows = data.flatMap((session) => {
    const scope = sessionScope(session);
    return scope ? [{ session, scope }] : [];
  });
  if (!rows.length) {
    return <V2Text color="muted">{k("drawer.noSession")}</V2Text>;
  }
  return (
    <ul className="divide-y divide-border">
      {rows.map(({ session, scope }) => {
        const title = sessionTitle(session, k);
        const action = k(isMobile ? "drawer.view" : "drawer.resume");
        return (
          <li
            key={session.id}
            className="flex items-center justify-between gap-3 py-2"
          >
            <div className="min-w-0">
              <V2Text weight="medium" truncate>
                {title}
              </V2Text>
              <V2Text variant="caption" color="muted">
                {k("drawer.filled", {
                  count: session.filled,
                  time: savedText(session.savedAt),
                })}
              </V2Text>
            </div>
            <V2Button
              size="sm"
              variant="outline"
              className="min-h-11 shrink-0 md:min-h-8"
              aria-label={`${action}: ${title}`}
              onClick={() => onOpen(scope)}
            >
              {action}
            </V2Button>
          </li>
        );
      })}
    </ul>
  );
};
GarageReconSessions.displayName = "GarageReconSessions";
