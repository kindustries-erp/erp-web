import * as React from "react";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  cashflowStatusBadge,
  cashflowStatusLabelKey,
} from "../../../domain/rules/cashflowStatus.rule";
import type { CashflowVoucherType } from "../../../domain/types/cashflowVoucher.types";

export interface CashflowStatusBadgeProps {
  status: string;
  voucherType: CashflowVoucherType;
}

/** Trạng thái phiếu, nhãn theo loại (Dự thu / Dự chi, Đã thu / Đã chi). */
export const CashflowStatusBadge: React.FC<CashflowStatusBadgeProps> = ({
  status,
  voucherType,
}) => {
  const { t } = useV2Translation();
  return (
    <V2Badge variant={cashflowStatusBadge(status)}>
      {t(
        `v2.cashflowVouchers.status.${cashflowStatusLabelKey(status, voucherType)}`,
        status,
      )}
    </V2Badge>
  );
};
