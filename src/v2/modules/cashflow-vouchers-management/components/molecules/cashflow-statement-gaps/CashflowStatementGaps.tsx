import * as React from "react";
import {
  V2AlertBanner,
  V2AlertBannerTone,
  V2Button,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type { CashflowStatementGap } from "../../../api/dtos/cashflowImport.dto";
import { formatImportDate } from "../../../utils/cashflowImportDate";

export interface CashflowStatementGapsProps {
  title: string;
  /** Theo thứ tự thời gian, như API trả. */
  gaps: CashflowStatementGap[];
}

const G = "v2.cashflowManagement.import.gaps";
const VISIBLE = 3;

const signed = (amount: number) =>
  `${amount > 0 ? "+" : "−"}${formatAmount(Math.abs(amount))}`;

/** Các khoảng ngày thiếu sao kê, mới nhất trước. Không có khoảng nào thì không hiện gì. */
export const CashflowStatementGaps: React.FC<CashflowStatementGapsProps> = ({
  title,
  gaps,
}) => {
  const { t } = useV2Translation();
  const [showAll, setShowAll] = React.useState(false);
  if (!gaps.length) return null;

  const latest = [...gaps].reverse();
  const shown = showAll ? latest : latest.slice(0, VISIBLE);
  const hidden = gaps.length - shown.length;

  return (
    <div
      data-testid="statement-gaps"
      className="flex flex-col items-start gap-1"
    >
      <V2AlertBanner tone={V2AlertBannerTone.WARNING} className="w-full p-3">
        {title}
        {shown.map((gap) => (
          <span
            key={`${gap.kind}-${gap.fromDate}-${gap.toDate}`}
            className="mt-1 block font-normal"
          >
            {t(`${G}.kinds.${gap.kind}`, {
              from: formatImportDate(gap.fromDate),
              to: formatImportDate(gap.toDate),
            })}
            {!!gap.amount &&
              `, ${t(`${G}.amount`, { amount: signed(gap.amount) })}`}
          </span>
        ))}
      </V2AlertBanner>
      {hidden > 0 && (
        <V2Button variant="link" size="sm" onClick={() => setShowAll(true)}>
          {t(`${G}.more`, { count: hidden })}
        </V2Button>
      )}
    </div>
  );
};
CashflowStatementGaps.displayName = "CashflowStatementGaps";
