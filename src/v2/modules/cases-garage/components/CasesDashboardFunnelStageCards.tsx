import {
  CheckCircle2,
  Clock,
  FileText,
  Inbox,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { V2Text } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount, formatNumber } from "@/v2/shared/utils/v2TableFormat";
import type {
  CasesDashboardFunnelBucket,
  CasesDashboardFunnelStage,
} from "../domain/casesDashboard.type";

export interface CasesDashboardFunnelStageCardsProps {
  bucket: CasesDashboardFunnelBucket;
  onStageClick: (stage: CasesDashboardFunnelStage) => void;
  onIntakeClick?: () => void;
}

interface StageCardDef {
  key: "intake" | CasesDashboardFunnelStage;
  titleKey: string;
  titleFallback: string;
  subKey: string;
  subFallback: string;
  icon: LucideIcon;
  toneClass: string;
  badgeClass: string;
}

const STAGE_CARDS: StageCardDef[] = [
  {
    key: "intake",
    titleKey: "v2.casesDashboardGarage.funnel.stageIntake",
    titleFallback: "1. Tổng Tiếp Nhận",
    subKey: "v2.casesDashboardGarage.funnel.stageIntakeSub",
    subFallback: "Tổng nhu cầu đưa xe vào xưởng",
    icon: Inbox,
    toneClass:
      "border-teal-500/25 bg-teal-500/10 hover:border-teal-500/50 text-teal-700 dark:text-teal-300",
    badgeClass: "bg-teal-500/15 text-teal-700 dark:text-teal-300",
  },
  {
    key: "quotation",
    titleKey: "v2.casesDashboardGarage.funnel.stageQuotation",
    titleFallback: "2. Báo Giá",
    subKey: "v2.casesDashboardGarage.funnel.stageQuotationSub",
    subFallback: "Phiếu báo giá đang chờ khách duyệt",
    icon: FileText,
    toneClass:
      "border-violet-500/25 bg-violet-500/10 hover:border-violet-500/50 text-violet-700 dark:text-violet-300",
    badgeClass: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  },
  {
    key: "inProgress",
    titleKey: "v2.casesDashboardGarage.funnel.stageInProgress",
    titleFallback: "3. Đang Xử Lý (Dự thu)",
    subKey: "v2.casesDashboardGarage.funnel.stageInProgressSub",
    subFallback: "Xe đang sửa chữa trong xưởng",
    icon: Clock,
    toneClass:
      "border-amber-500/25 bg-amber-500/10 hover:border-amber-500/50 text-amber-700 dark:text-amber-300",
    badgeClass: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  },
  {
    key: "completed",
    titleKey: "v2.casesDashboardGarage.funnel.stageCompleted",
    titleFallback: "4. Đã Hoàn Thành (Doanh thu)",
    subKey: "v2.casesDashboardGarage.funnel.stageCompletedSub",
    subFallback: "Đã nghiệm thu & ghi nhận doanh thu",
    icon: CheckCircle2,
    toneClass:
      "border-emerald-500/25 bg-emerald-500/10 hover:border-emerald-500/50 text-emerald-700 dark:text-emerald-300",
    badgeClass: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  },
  {
    key: "cancelled",
    titleKey: "v2.casesDashboardGarage.funnel.stageCancelled",
    titleFallback: "5. Hủy / Từ Chối",
    subKey: "v2.casesDashboardGarage.funnel.stageCancelledSub",
    subFallback: "Phiếu đã hủy hoặc khách từ chối",
    icon: XCircle,
    toneClass:
      "border-rose-500/25 bg-rose-500/10 hover:border-rose-500/50 text-rose-700 dark:text-rose-300",
    badgeClass: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
  },
];

/** Hàng 5 Cards Phễu Chuyển Đổi (Tiếp nhận → Báo giá → Đang xử lý → Hoàn thành → Hủy) giống V1. */
export function CasesDashboardFunnelStageCards({
  bucket,
  onStageClick,
  onIntakeClick,
}: CasesDashboardFunnelStageCardsProps) {
  const { t } = useV2Translation();
  const unit = t("v2.garageCasesDashboard.kpi.vehiclesUnit", "xe");

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {STAGE_CARDS.map((card) => {
        const Icon = card.icon;
        const isIntake = card.key === "intake";
        const count = isIntake
          ? bucket.totalVehicles
          : (bucket.stages[card.key as CasesDashboardFunnelStage]?.vehicles ??
            0);
        const amount = isIntake
          ? bucket.totalAmount
          : (bucket.stages[card.key as CasesDashboardFunnelStage]?.amount ?? 0);
        const rate = isIntake
          ? 100
          : (bucket.stages[card.key as CasesDashboardFunnelStage]?.rate ?? 0);
        const handleClick = isIntake
          ? onIntakeClick
          : () => onStageClick(card.key as CasesDashboardFunnelStage);

        return (
          <button
            key={card.key}
            type="button"
            onClick={handleClick}
            data-testid={`funnel-row-${card.key}`}
            className={`flex flex-col justify-between gap-2 rounded-xl border p-3.5 text-left transition-colors ${card.toneClass}`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="text-xs font-bold">
                  {t(card.titleKey, card.titleFallback)}
                </span>
              </div>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${card.badgeClass}`}
              >
                {rate}%
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <div className="text-xl font-bold text-foreground">
                {formatNumber(count)} {unit}
              </div>
              <div className="font-mono text-xs font-semibold tabular-nums text-foreground/90">
                {formatAmount(amount)}
              </div>
            </div>
            <V2Text variant="caption" color="muted" className="line-clamp-2">
              {t(card.subKey, card.subFallback)}
            </V2Text>
          </button>
        );
      })}
    </div>
  );
}
