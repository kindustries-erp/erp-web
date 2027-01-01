import * as React from "react";
import { openFinanceReconciliation } from "@/v2/core/cashflow-vouchers";
import { ReconciliationPeriods } from "@/v2/core/reconciliation";
import {
  V2StandardDrawer,
  V2TabBar,
  V2TabBarVariant,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../locales/invoicesSync.locale";
import type { InvoiceReconcileSource } from "./useInvoiceReconcileSources";

export interface InvoiceReconcileDrawerProps {
  /** Ít nhất một nguồn. */
  sources: InvoiceReconcileSource[];
  onClose: () => void;
}

/** Chọn nguồn tiền và kỳ rồi mở trang đối soát ở sheet Theo hóa đơn. */
export const InvoiceReconcileDrawer: React.FC<InvoiceReconcileDrawerProps> = ({
  sources,
  onClose,
}) => {
  const { t } = useV2Translation();
  const k = (key: string) => t(`v2.invoicesSync.header.${key}`);
  const [source, setSource] = React.useState(sources[0]);
  return (
    <V2StandardDrawer
      open
      onClose={onClose}
      mode="view"
      title={k("reconcile")}
      layout="1-column"
      size="md"
    >
      <div className="flex min-w-0 flex-col gap-3">
        {sources.length > 1 && (
          <V2TabBar
            variant={V2TabBarVariant.UNDERLINE}
            ariaLabel={k("reconcileSource")}
            activeTabKey={source}
            onTabChange={(key) => setSource(key as InvoiceReconcileSource)}
            tabs={sources.map((key) => ({
              key,
              label: k(key === "BANK" ? "reconcileBank" : "reconcileCash"),
            }))}
          />
        )}
        <V2Text color="muted">{k("reconcileHint")}</V2Text>
        <ReconciliationPeriods
          onOpen={(period) =>
            openFinanceReconciliation({
              sourceType: source,
              sheet: "invoice",
              ...period,
            })
          }
        />
      </div>
    </V2StandardDrawer>
  );
};
InvoiceReconcileDrawer.displayName = "InvoiceReconcileDrawer";
