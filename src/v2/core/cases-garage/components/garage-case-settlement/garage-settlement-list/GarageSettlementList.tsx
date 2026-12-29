import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseSettlementState } from "../garageCaseSettlement.type";
import {
  GarageSettlementLineItem,
  type GarageSettlementLineItemProps,
} from "./GarageSettlementLineItem";

const KEY = "v2.garageCaseSettlement";
const DIRECTIONS = ["RECEIVABLE", "PAYABLE"] as const;

export interface GarageSettlementListProps extends Omit<
  GarageSettlementLineItemProps,
  "line" | "permissions"
> {
  data: GarageCaseSettlementState;
}

/** Các khoản phải thu, phải trả của phiếu, chia nhóm Thu và Chi. */
export function GarageSettlementList({
  data,
  ...actions
}: GarageSettlementListProps) {
  const { t } = useV2Translation();
  if (!data.lines.length) {
    return data.needsOutInvoice ? null : (
      <V2Text variant="caption" color="muted">
        {t(`${KEY}.empty`)}
      </V2Text>
    );
  }
  return (
    <V2Stack className="overflow-hidden rounded-lg border border-border">
      {DIRECTIONS.map((direction) => {
        const rows = data.lines.filter((line) => line.direction === direction);
        if (!rows.length) return null;
        const title = t(`${KEY}.group.${direction}`);
        return (
          <V2Stack
            key={direction}
            className="border-b border-border last:border-b-0"
          >
            <V2Text
              variant="caption"
              weight="semibold"
              color="muted"
              className="border-b border-border bg-muted/50 px-3 py-1.5"
            >
              {title}
            </V2Text>
            <ul aria-label={title}>
              {rows.map((line) => (
                <GarageSettlementLineItem
                  key={line.debtId}
                  line={line}
                  permissions={data.permissions}
                  {...actions}
                />
              ))}
            </ul>
          </V2Stack>
        );
      })}
    </V2Stack>
  );
}
