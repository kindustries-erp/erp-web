import { V2Text } from "@/v2/shared/components/atoms";
import { V2OverviewCard } from "@/v2/shared/components/molecules";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatCompactCurrency } from "@/v2/shared/utils/formatCompactCurrency";
import { formatAmount, formatNumber } from "@/v2/shared/utils/v2TableFormat";

export interface ProjectedClassificationItem {
  key: string;
  vehicles: number;
  amount: number;
}

export interface CasesDashboardProjectedCardProps {
  title: string;
  vehicles: number;
  amount: number;
  classifications: ProjectedClassificationItem[];
  onClassificationClick?: (classification: string) => void;
  testId?: string;
}

const CLASS_DEFAULTS: Record<string, string> = {
  SUA_CHUA_CHUNG: "Sửa chữa chung",
  KY_GUI_NOI_BO: "Ký gửi nội bộ",
  OJ_NGOAI: "OJ ngoài",
  KHAC: "Khác",
};

/** Thẻ Dự thu hiển thị tổng xe, tổng tiền và breakdown theo 4 phân loại ERP. */
export function CasesDashboardProjectedCard({
  title,
  vehicles,
  amount,
  classifications,
  onClassificationClick,
  testId,
}: CasesDashboardProjectedCardProps) {
  const { t } = useV2Translation();

  return (
    <V2OverviewCard
      as="section"
      padding="md"
      className="flex flex-col gap-3"
      data-testid={testId}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <V2Text variant="label" color="muted">
            {title}
          </V2Text>
          <V2Text
            variant="h3"
            data-testid={testId ? `${testId}-counts` : undefined}
          >
            {formatNumber(vehicles)}{" "}
            {t("v2.garageCasesDashboard.kpi.vehiclesUnit", "xe")}
          </V2Text>
        </div>
        <V2Text variant="currency" color="default">
          {formatAmount(amount)}
        </V2Text>
      </div>

      <div className="grid grid-cols-2 gap-1.5 border-t border-border/60 pt-2">
        {classifications.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => onClassificationClick?.(c.key)}
            disabled={!onClassificationClick}
            className="flex items-center justify-between gap-1 rounded-md bg-muted/30 px-2 py-1 text-left text-[11px] transition-colors hover:bg-muted/60 disabled:cursor-default"
          >
            <span className="truncate text-muted-foreground">
              {t(
                `v2.garageCasesDashboard.classification.${c.key}`,
                CLASS_DEFAULTS[c.key] ?? c.key,
              )}
            </span>
            <span className="shrink-0 font-semibold text-foreground">
              {formatNumber(c.vehicles)} · {formatCompactCurrency(c.amount)}
            </span>
          </button>
        ))}
      </div>
    </V2OverviewCard>
  );
}
