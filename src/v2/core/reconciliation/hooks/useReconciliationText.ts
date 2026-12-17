import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  scopedReconciliationText,
  type ReconciliationTranslate,
} from "../domain/rules/reconciliationText.rule";

/** Phạm vi chữ của module đang dùng panel (vd. `v2.garageCaseReconciliation`). */
export const ReconciliationTextScope = React.createContext<string | undefined>(
  undefined,
);

/** Hàm dịch của họ reconciliation theo phạm vi trong context. */
export function useReconciliationText(): ReconciliationTranslate {
  const { t } = useV2Translation();
  const scope = React.useContext(ReconciliationTextScope);
  return React.useMemo(() => scopedReconciliationText(t, scope), [t, scope]);
}
