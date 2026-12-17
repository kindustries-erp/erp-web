import type {
  GarageCaseCostBreakdown,
  GarageCaseGrossProfit,
} from "./garageCaseFinancial.type";

export type GarageCaseCostPartKey =
  | keyof GarageCaseCostBreakdown
  | "assessorCommission"
  | "brokerCommission";

export interface GarageCaseCostPart {
  key: GarageCaseCostPartKey;
  amount: number;
  /** Dòng phụ chỉ hiện khi khác 0. */
  optional: boolean;
}

const TOLERANCE = 1;

/**
 * Các phần của chi phí, cộng lại bằng tổng chi phí. Sổ khớp phiếu thì TK 1543 hiện thành HH giám
 * định viên và môi giới; phần không tách được vẫn ở dòng hoa hồng gộp.
 */
export function buildGarageCaseCostParts(
  data: Pick<GarageCaseGrossProfit, "costBreakdown" | "commissionSplit">,
): GarageCaseCostPart[] {
  const breakdown = data.costBreakdown;
  if (!breakdown) return [];
  const split = data.commissionSplit;
  const part = (
    key: GarageCaseCostPartKey,
    amount: number,
    optional = false,
  ): GarageCaseCostPart => ({ key, amount, optional });
  const rest = split
    ? breakdown.commission - split.assessor - split.broker
    : breakdown.commission;
  const commission = split
    ? [
        part("assessorCommission", split.assessor, true),
        part("brokerCommission", split.broker, true),
        ...(Math.abs(rest) > TOLERANCE ? [part("commission", rest)] : []),
      ]
    : [part("commission", rest)];

  return [
    part("parts", breakdown.parts),
    part("outsource", breakdown.outsource),
    ...commission,
    part("other", breakdown.other),
    part("generalCommission", breakdown.generalCommission, true),
    part("unreconciled", breakdown.unreconciled, true),
  ];
}
