import * as React from "react";
import { ChevronRight, Network, RotateCcw } from "lucide-react";
import { V2Badge, V2Button, V2Text } from "@/v2/shared/components";
import { V2OverviewSectionHeader } from "@/v2/shared/components/molecules/v2-overview-section-header";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { HomeLaneGroup } from "../../data/homeWorkflowView";
import {
  ECOSYSTEM_LINKS,
  ECOSYSTEM_TIERS,
  LANE_ICONS,
  TONE_COLOR,
} from "./homeEcosystemGraph.data";

export interface HomeEcosystemChartProps {
  lanes: HomeLaneGroup[];
  activeLaneId: string | null;
  onSelectLane: (laneId: string | null) => void;
}

export const HomeEcosystemChart: React.FC<HomeEcosystemChartProps> = ({
  lanes,
  activeLaneId,
  onSelectLane,
}) => {
  const { t } = useV2Translation();
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);
  const focusId = hoveredId ?? activeLaneId;

  const laneMap = React.useMemo(
    () => new Map(lanes.map((lane) => [lane.id, lane])),
    [lanes],
  );

  const connectedIds = React.useMemo(() => {
    const set = new Set<string>();
    if (!focusId) return set;
    set.add(focusId);
    for (const link of ECOSYSTEM_LINKS) {
      if (link.source === focusId) set.add(link.target);
      if (link.target === focusId) set.add(link.source);
    }
    return set;
  }, [focusId]);

  return (
    <section
      aria-label={t(
        "v2.home.ecosystemTitle",
        "Bản đồ phân hệ & liên kết nghiệp vụ",
      )}
      className="space-y-3"
    >
      <V2OverviewSectionHeader
        title={t(
          "v2.home.ecosystemTitle",
          "Bản đồ phân hệ & liên kết nghiệp vụ",
        )}
        description={t(
          "v2.home.ecosystemDesc",
          "Rê chuột để xem liên kết giữa các phân hệ, bấm vào một phân hệ để xem quy trình chi tiết bên dưới.",
        )}
        icon={<Network className="h-3.5 w-3.5" />}
        rightSlot={
          activeLaneId ? (
            <V2Button
              variant="ghost"
              size="xs"
              className="h-7 px-2.5 text-xs"
              leftIcon={<RotateCcw className="h-3 w-3" />}
              onClick={() => onSelectLane(null)}
            >
              {t("v2.home.clearFilter", "Xem tất cả")}
            </V2Button>
          ) : null
        }
      />

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.35fr_auto_1fr_auto_1fr] lg:items-stretch">
        {ECOSYSTEM_TIERS.map((tier, tierIdx) => (
          <React.Fragment key={tier.id}>
            <div className="flex flex-col gap-2 rounded-xl bg-black/[0.035] p-3 dark:bg-white/[0.025]">
              <V2Text
                as="h3"
                variant="caption"
                weight="semibold"
                color="muted"
                className="px-0.5 uppercase tracking-wide"
              >
                {t(tier.labelKey, tier.fallback)}
              </V2Text>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                {tier.laneIds.map((laneId) => {
                  const lane = laneMap.get(laneId);
                  if (!lane) return null;
                  const Icon = LANE_ICONS[laneId] ?? Network;
                  const color = TONE_COLOR[lane.tone];
                  const isSelected = activeLaneId === lane.id;
                  const isConnected =
                    focusId !== null && connectedIds.has(lane.id);
                  const isDimmed = focusId !== null && !isConnected;

                  return (
                    <V2Button
                      key={lane.id}
                      type="button"
                      variant="ghost"
                      data-testid={`ecosystem-node-${lane.id}`}
                      onClick={() => onSelectLane(isSelected ? null : lane.id)}
                      onMouseEnter={() => setHoveredId(lane.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      className={cn(
                        "h-auto w-full justify-start gap-2.5 rounded-xl border border-border/80 dark:border-white/[0.06] bg-surface px-3 py-2 text-left [box-shadow:var(--card-shadow)] transition-all duration-150",
                        "hover:border-border-hover hover:bg-surface-hover",
                        isSelected &&
                          "border-primary/50 bg-primary/10 dark:border-primary/40 dark:bg-primary/15",
                        !isSelected && isConnected && "border-primary/35",
                        isDimmed && "opacity-45",
                      )}
                    >
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-white"
                        style={{ backgroundColor: color }}
                        aria-hidden="true"
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <V2Text
                        as="span"
                        variant="caption"
                        weight="semibold"
                        className="min-w-0 flex-1 truncate text-foreground"
                      >
                        {lane.title}
                      </V2Text>
                      <V2Badge
                        variant="secondary"
                        className="h-5 shrink-0 px-1.5 text-[10px] font-normal tabular-nums text-muted-foreground"
                      >
                        {lane.unlockedCount}/{lane.totalCount}
                      </V2Badge>
                    </V2Button>
                  );
                })}
              </div>
            </div>

            {tierIdx < ECOSYSTEM_TIERS.length - 1 && (
              <div
                className="hidden items-center justify-center text-muted-foreground/50 lg:flex"
                aria-hidden="true"
              >
                <ChevronRight className="h-4 w-4" />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </section>
  );
};
