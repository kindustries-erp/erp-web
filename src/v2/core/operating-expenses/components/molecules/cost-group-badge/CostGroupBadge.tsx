import * as React from "react";
import { V2Badge, V2BadgeVariant } from "@/v2/shared/components/atoms/v2-badge";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { OpexCostGroup } from "../../../domain/types/operatingExpense.types";

export interface CostGroupBadgeProps {
  group?: OpexCostGroup | null;
  className?: string;
}

const VARIANT: Record<OpexCostGroup, V2BadgeVariant> = {
  [OpexCostGroup.OPEX]: V2BadgeVariant.SECONDARY,
  [OpexCostGroup.COGS]: V2BadgeVariant.WARNING,
  [OpexCostGroup.COMMISSION]: V2BadgeVariant.SUCCESS,
  [OpexCostGroup.FINANCIAL]: V2BadgeVariant.OUTLINE,
};

/** Nhãn nhóm chi phí (OPEX/Giá vốn/Hoa hồng/Tài chính). */
export const CostGroupBadge: React.FC<CostGroupBadgeProps> = ({
  group,
  className,
}) => {
  const { t } = useV2Translation();
  if (!group) return null;
  return (
    <V2Badge
      variant={VARIANT[group] ?? V2BadgeVariant.DEFAULT}
      size="sm"
      data-testid={`opex-cost-group-${group}`}
      className={cn("whitespace-nowrap font-medium", className)}
    >
      {t(`v2.operatingExpenses.costGroups.${group}`, group)}
    </V2Badge>
  );
};
