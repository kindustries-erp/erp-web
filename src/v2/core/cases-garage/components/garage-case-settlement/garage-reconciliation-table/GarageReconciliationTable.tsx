import { useMemo } from "react";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { reconcileGarageCase } from "../garageReconciliation.helper";
import { GarageReconciliationIdle } from "./GarageReconciliationIdle";
import { GarageReconciliationSectionCard } from "./GarageReconciliationSectionCard";
import type { GarageReconciliationTableProps } from "./GarageReconciliationTable.type";

const KEY = "v2.garageCaseSettlement";

/**
 * Bảng đối soát thu chi của phiếu dịch vụ, chia thẻ Phải thu, Phải trả, Thu khác, Chi khác. Mỗi dòng là một hạng mục
 * với số tiền, phiếu, sao kê, hóa đơn và tình trạng.
 */
export function GarageReconciliationTable({
  data,
  ...actions
}: GarageReconciliationTableProps) {
  const { t } = useV2Translation();
  const { groups, sections, expected, cancelled } = useMemo(
    () => reconcileGarageCase(data),
    [data],
  );
  const [receivable, payable] = sections;
  const showsReference = groups.some(
    ({ kind }) => kind === "CUSTOMER" || kind === "INSURER",
  );

  return (
    <V2Stack gap="sm" data-testid="garage-reconciliation">
      {showsReference && (
        <V2Text variant="caption" color="muted">
          {t(`${KEY}.reconcile.referenceNote`)}
        </V2Text>
      )}
      {!groups.length && !data.needsOutInvoice && (
        <V2Text variant="caption" color="muted">
          {t(`${KEY}.empty`)}
        </V2Text>
      )}
      {sections
        .filter((section) => section.rows.length > 0)
        .map((section) => (
          <GarageReconciliationSectionCard
            key={section.kind}
            section={section}
            mainDue={
              (section.kind === "OTHER_RECEIPT" ? receivable : payable).due
            }
            permissions={data.permissions}
            {...actions}
          />
        ))}
      <GarageReconciliationIdle
        expected={expected}
        cancelled={cancelled}
        openDocument={actions.openDocument}
      />
    </V2Stack>
  );
}
