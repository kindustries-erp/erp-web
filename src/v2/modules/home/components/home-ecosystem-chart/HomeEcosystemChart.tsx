import * as React from "react";
import { ChevronRight, Network, RotateCcw } from "lucide-react";
import { V2Badge, V2Button, V2Text } from "@/v2/shared/components";
import { V2OverviewSectionHeader } from "@/v2/shared/components/molecules/v2-overview-section-header";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { HomeLaneGroup } from "../../data/homeWorkflowView";
import {
  ECOSYSTEM_LINKS,
  LANE_ICONS,
  TONE_COLOR,
} from "./homeEcosystemGraph.data";

export interface HomeEcosystemChartProps {
  lanes: HomeLaneGroup[];
  activeLaneId: string | null;
  highlightedLaneIds?: Set<string> | null;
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

const PLATFORM_LANE_IDS = ["sec-admin", "sec-personal", "sec-settings"];

export const HomeEcosystemChart: React.FC<HomeEcosystemChartProps> = ({
  lanes,
  activeLaneId,
  highlightedLaneIds,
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
    if (focusId) {
      set.add(focusId);
      for (const link of ECOSYSTEM_LINKS) {
        if (link.source === focusId) set.add(link.target);
        if (link.target === focusId) set.add(link.source);
      }
      return set;
    }
    if (highlightedLaneIds && highlightedLaneIds.size > 0) {
      return highlightedLaneIds;
    }
    return set;
  }, [focusId, highlightedLaneIds]);

  const hasFocus = Boolean(
    focusId || (highlightedLaneIds && highlightedLaneIds.size > 0),
  );

  const renderTile = (laneId: string, compact = false) => {
    const lane = laneMap.get(laneId);
    if (!lane) return null;
    const Icon = LANE_ICONS[laneId] ?? Network;
    const color = TONE_COLOR[lane.tone];
    const isSelected = activeLaneId === lane.id;
    const isConnected = hasFocus && connectedIds.has(lane.id);
    const isDimmed = hasFocus && !isConnected;
    const hint = t(`v2.home.laneHints.${lane.id}`, "");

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
          "h-auto w-full items-start justify-start gap-2.5 rounded-xl border border-border/80 dark:border-white/[0.06] bg-surface text-left [box-shadow:var(--card-shadow)] transition-all duration-150",
          compact ? "px-2.5 py-2.5" : "gap-3 px-3.5 py-3",
          "hover:border-border-hover hover:bg-surface-hover",
          isSelected &&
            "border-primary/50 bg-primary/10 dark:border-primary/40 dark:bg-primary/15",
          !isSelected && isConnected && "border-primary/40",
          isDimmed && "opacity-40",
        )}
      >
        <span
          className={cn(
            "mt-0.5 flex shrink-0 items-center justify-center rounded-lg text-white shadow-2xs",
            compact ? "h-8 w-8" : "h-9 w-9",
          )}
          style={{ backgroundColor: color }}
          aria-hidden="true"
        >
          <Icon className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1 space-y-0.5">
          <span
            className={cn(
              "flex gap-1.5",
              compact
                ? "flex-col items-start"
                : "items-center justify-between gap-2",
            )}
          >
            <V2Text
              as="span"
              variant="caption"
              weight="bold"
              className="w-full truncate text-foreground"
            >
              {lane.title}
            </V2Text>
            <V2Badge
              variant="secondary"
              className="h-4 shrink-0 px-1.5 text-[10px] font-normal tabular-nums text-muted-foreground"
            >
              {lane.unlockedCount}/{lane.totalCount}
            </V2Badge>
          </span>
          {!compact && hint && (
            <V2Text
              as="span"
              variant="caption"
              color="muted"
              className="block truncate text-[11px] font-normal"
            >
              {hint}
            </V2Text>
          )}
        </span>
      </V2Button>
    );
  };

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

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.45fr_auto_1fr] lg:items-stretch">
        <div className="flex flex-col gap-2.5 rounded-xl bg-black/[0.018] p-3 dark:bg-white/[0.025]">
          <V2Text
            as="h3"
            variant="caption"
            weight="semibold"
            color="muted"
            className="px-0.5 uppercase tracking-wide"
          >
            {t("v2.home.tierOperations", "1. Vận hành & Kho")}
          </V2Text>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {OPS_LANE_IDS.map((id) => renderTile(id))}
          </div>
        </div>

        <div
          className="hidden items-center justify-center text-muted-foreground/50 lg:flex"
          aria-hidden="true"
        >
          <ChevronRight className="h-4 w-4" />
        </div>

        <div className="flex flex-col justify-between gap-2.5 rounded-xl bg-black/[0.018] p-3 dark:bg-white/[0.025]">
          <div className="space-y-2.5">
            <V2Text
              as="h3"
              variant="caption"
              weight="semibold"
              color="muted"
              className="px-0.5 uppercase tracking-wide"
            >
              {t("v2.home.tierCore", "2. Điều phối Kho & Tài chính")}
            </V2Text>
            {renderTile("sec-accounting")}
          </div>

          <div className="space-y-2">
            <V2Text
              as="h3"
              variant="caption"
              weight="semibold"
              color="muted"
              className="px-0.5 uppercase tracking-wide"
            >
              {t("v2.home.tierPlatform", "3. Nền tảng & Quản trị")}
            </V2Text>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {PLATFORM_LANE_IDS.map((id) => renderTile(id, true))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
