import type * as React from "react";
import type { NetoffPartnerOverview } from "../../../domain/types/netoff.types";

export interface NetoffPartnerSummaryProps {
  overview: NetoffPartnerOverview;
  /** Số còn lại của dòng tiền. */
  sourceRemaining: number;
  /** Được phép cấn: có quyền, dòng không bị chặn và còn tiền. */
  actionable: boolean;
  proposalCount: number;
  debtLink?: React.ReactNode;
  onDistribute: () => void;
}
