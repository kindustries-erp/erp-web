import * as React from "react";
import { V2Badge, V2BadgeVariant } from "@/v2/shared/components/atoms/v2-badge";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { ReceptionStatus } from "../../../domain/types/vehicleReception.types";

export interface ReceptionStatusBadgeProps {
  status?: ReceptionStatus | null;
  className?: string;
}

const VARIANT: Record<ReceptionStatus, V2BadgeVariant> = {
  [ReceptionStatus.DRAFT]: V2BadgeVariant.SECONDARY,
  [ReceptionStatus.RECEIVED]: V2BadgeVariant.WARNING,
  [ReceptionStatus.DELIVERED]: V2BadgeVariant.SUCCESS,
  [ReceptionStatus.CANCELLED]: V2BadgeVariant.OUTLINE,
};

/** Nhãn trạng thái phiếu tiếp nhận. */
export const ReceptionStatusBadge: React.FC<ReceptionStatusBadgeProps> = ({
  status,
  className,
}) => {
  const { t } = useV2Translation();
  if (!status) return null;
  return (
    <V2Badge
      variant={VARIANT[status]}
      size="sm"
      className={className}
      data-testid={`reception-status-${status}`}
    >
      {t(`v2.vehicleReceptions.status.${status}`, status)}
    </V2Badge>
  );
};
ReceptionStatusBadge.displayName = "ReceptionStatusBadge";
