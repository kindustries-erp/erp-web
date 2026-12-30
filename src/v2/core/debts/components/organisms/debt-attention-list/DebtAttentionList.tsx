import * as React from "react";
import { AlertTriangle, PlusCircle, type LucideIcon } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Skeleton } from "@/v2/shared/components/atoms/v2-skeleton";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Panel } from "@/v2/shared/components/molecules/v2-panel";
import { V2_TONE_SOFT_CLASS, V2Tone } from "@/v2/shared/constants/v2Tone";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { debtExcessTotal } from "../../../domain/rules/debtExcess.rule";
import type {
  DebtAgingHorizon,
  DebtAnalyticsSummary,
  DebtExcessKind,
} from "../../../domain/types/debtAnalytics.types";

export interface DebtAttentionListProps {
  summary?: DebtAnalyticsSummary;
  /** Phải thu quá hạn trên 90 ngày */
  overdueReceivable?: number;
  loading?: boolean;
  onOpenHorizon: (horizon: DebtAgingHorizon) => void;
  onOpenExcess: (kind: DebtExcessKind) => void;
  className?: string;
}

interface AttentionItem {
  testId: string;
  Icon: LucideIcon;
  tone: V2Tone;
  title: string;
  hint: string;
  amount: number;
  count?: number;
  onOpen: () => void;
}

/** Việc cần xử lý trước nhất đứng đầu: nợ quá lâu, rồi các khoản chi vượt, thu dư. */
const EXCESS_ORDER: DebtExcessKind[] = [
  "supplier-excess",
  "over-paid",
  "over-collected",
];

/** Các khoản cần kiểm tra; dòng bằng 0 vẫn hiện nhưng không bấm được, dòng API chưa trả thì ẩn. */
export const DebtAttentionList: React.FC<DebtAttentionListProps> = ({
  summary,
  overdueReceivable,
  loading = false,
  onOpenHorizon,
  onOpenExcess,
  className,
}) => {
  const { t } = useV2Translation();
  const items: AttentionItem[] = [];
  if (overdueReceivable !== undefined) {
    items.push({
      testId: "debt-attention-overdue90",
      Icon: AlertTriangle,
      tone: V2Tone.DANGER,
      title: t("v2.debts.attention.overdue90"),
      hint: t("v2.debts.attention.overdue90Hint"),
      amount: overdueReceivable,
      onOpen: () => onOpenHorizon("criticalOverdue90Plus"),
    });
  }
  EXCESS_ORDER.forEach((kind) => {
    const total = debtExcessTotal(summary, kind);
    if (!total) return;
    items.push({
      testId: `debt-excess-${kind}`,
      Icon: PlusCircle,
      tone: V2Tone.WARNING,
      title: t(`v2.debts.excess.kinds.${kind}`),
      hint: t(`v2.debts.excess.hints.${kind}`),
      ...total,
      onOpen: () => onOpenExcess(kind),
    });
  });

  return (
    <V2Panel
      elevated
      title={t("v2.debts.overview.attention")}
      className={className}
    >
      <div
        data-testid="debt-attention-list"
        aria-busy={loading}
        className="-mx-2 flex flex-col gap-1"
      >
        {loading ? (
          <V2Skeleton className="mx-2 h-56" />
        ) : (
          items.map(({ Icon, ...item }) => (
            <V2Button
              key={item.testId}
              type="button"
              variant="ghost"
              data-testid={item.testId}
              disabled={!(item.count ?? item.amount)}
              onClick={item.onOpen}
              className="h-auto min-h-[56px] w-full justify-start gap-3 whitespace-normal rounded-lg px-2 py-2 text-left font-normal disabled:cursor-default disabled:opacity-100"
            >
              <span
                aria-hidden
                className={cn(
                  "grid h-8 w-8 shrink-0 place-items-center rounded-lg",
                  V2_TONE_SOFT_CLASS[item.tone],
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <V2Text as="span" weight="medium">
                  {item.title}
                </V2Text>
                <V2Text as="span" variant="body-sm" color="muted">
                  {item.hint}
                </V2Text>
              </span>
              <span className="flex shrink-0 flex-col items-end">
                <V2Text as="span" weight="semibold" className="tabular-nums">
                  {formatAmount(item.amount)}
                </V2Text>
                {item.count !== undefined && (
                  <V2Text as="span" variant="body-sm" color="muted">
                    {t("v2.debts.excess.count", { count: item.count })}
                  </V2Text>
                )}
              </span>
            </V2Button>
          ))
        )}
      </div>
    </V2Panel>
  );
};
