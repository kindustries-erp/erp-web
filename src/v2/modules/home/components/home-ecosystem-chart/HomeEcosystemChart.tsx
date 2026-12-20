import * as React from "react";
import { ArrowUpRight, ChevronRight, Network } from "lucide-react";
import type { WorkflowCardActions } from "@/v2/core/workflow";
import { V2Badge, V2Button, V2Progress, V2Text } from "@/v2/shared/components";
import { V2OverviewCard } from "@/v2/shared/components/molecules/v2-overview-card";
import { V2OverviewSectionHeader } from "@/v2/shared/components/molecules/v2-overview-section-header";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { HomeLaneGroup } from "../../data/homeWorkflowView";
import { LANE_ICONS, TONE_COLOR } from "./homeEcosystemGraph.data";

export interface HomeEcosystemChartProps {
  lanes: HomeLaneGroup[];
  actions: WorkflowCardActions;
  activeLaneId: string | null;
  onSelectLane: (laneId: string | null) => void;
}

const OPS_LANE_IDS = [
  "sec-sales",
  "sec-purchasing",
  "sec-manufacturing",
  "sec-garage",
  "sec-vinfast",
  "sec-inventory",
];

const CORE_PLATFORM_LANE_IDS = [
  "sec-accounting",
  "sec-admin",
  "sec-personal",
  "sec-settings",
];

export const HomeEcosystemChart: React.FC<HomeEcosystemChartProps> = ({
  lanes,
  actions,
  activeLaneId,
  onSelectLane,
}) => {
  const { t } = useV2Translation();
  const laneMap = React.useMemo(
    () => new Map(lanes.map((lane) => [lane.id, lane])),
    [lanes],
  );

  const renderModuleCard = (laneId: string) => {
    const lane = laneMap.get(laneId);
    if (!lane) return null;
    const Icon = LANE_ICONS[laneId] ?? Network;
    const color = TONE_COLOR[lane.tone];
    const hint = t(`v2.home.laneHints.${lane.id}`, "");
    const ratio =
      lane.totalCount > 0
        ? Math.round((lane.unlockedCount / lane.totalCount) * 100)
        : 0;
    const quickCards = lane.cards
      .filter((c) => !actions[c.id]?.locked)
      .slice(0, 3);

    return (
      <V2OverviewCard
        key={lane.id}
        padding="sm"
        className={cn(
          "flex flex-col justify-between gap-3 transition-all hover:border-border-hover",
          activeLaneId === lane.id && "border-primary/50",
        )}
      >
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white shadow-2xs"
                style={{ backgroundColor: color }}
                aria-hidden="true"
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <V2Text
                  as="h3"
                  variant="body-sm"
                  weight="bold"
                  className="truncate text-foreground"
                >
                  {lane.title}
                </V2Text>
                {hint && (
                  <V2Text
                    as="p"
                    variant="caption"
                    color="muted"
                    className="line-clamp-1 text-[11px]"
                  >
                    {hint}
                  </V2Text>
                )}
              </div>
            </div>
            <V2Badge
              variant="secondary"
              className="h-5 shrink-0 px-1.5 text-[10px] font-normal tabular-nums text-muted-foreground"
            >
              {lane.unlockedCount}/{lane.totalCount}
            </V2Badge>
          </div>

          <V2Progress value={ratio} className="h-1" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-1.5 pt-0.5">
          <div className="flex flex-wrap items-center gap-1">
            {quickCards.map((card) => (
              <V2Button
                key={card.id}
                type="button"
                variant="secondary"
                size="xs"
                className="h-6 rounded-md px-2 text-[11px] font-medium"
                rightIcon={<ArrowUpRight className="h-2.5 w-2.5 opacity-60" />}
                onClick={() => actions[card.id]?.onActivate?.()}
              >
                {card.label}
              </V2Button>
            ))}
          </div>

          <V2Button
            type="button"
            variant="ghost"
            size="xs"
            data-testid={`ecosystem-node-${lane.id}`}
            className="ml-auto h-6 px-2 text-[11px] text-muted-foreground hover:text-foreground"
            rightIcon={<ChevronRight className="h-3 w-3" />}
            onClick={() => onSelectLane(lane.id)}
          >
            {t("v2.home.viewWorkflow", "Xem quy trình")}
          </V2Button>
        </div>
      </V2OverviewCard>
    );
  };

  return (
    <section
      aria-label={t(
        "v2.home.ecosystemTitle",
        "Bản đồ phân hệ & liên kết nghiệp vụ",
      )}
      className="space-y-5"
    >
      <V2OverviewSectionHeader
        title={t(
          "v2.home.ecosystemTitle",
          "Bản đồ phân hệ & liên kết nghiệp vụ",
        )}
        description={t(
          "v2.home.ecosystemDesc",
          "Mở nhanh trang thường dùng hoặc bấm Xem quy trình để xem từng bước của phân hệ.",
        )}
        icon={<Network className="h-3.5 w-3.5" />}
      />

      <div className="space-y-4">
        <div className="space-y-2">
          <V2Text
            as="h3"
            variant="caption"
            weight="semibold"
            color="muted"
            className="uppercase tracking-wide"
          >
            {t("v2.home.tierOperations", "1. Vận hành & Kho")}
          </V2Text>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {OPS_LANE_IDS.map(renderModuleCard)}
          </div>
        </div>

        <div className="space-y-2">
          <V2Text
            as="h3"
            variant="caption"
            weight="semibold"
            color="muted"
            className="uppercase tracking-wide"
          >
            {t("v2.home.tierCore", "2. Tài chính & Nền tảng")}
          </V2Text>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {CORE_PLATFORM_LANE_IDS.map(renderModuleCard)}
          </div>
        </div>
      </div>
    </section>
  );
};
