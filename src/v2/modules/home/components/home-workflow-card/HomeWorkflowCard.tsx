import * as React from "react";
import { ArrowUpRight, BookOpen, Lock } from "lucide-react";
import type { WorkflowCardAction } from "@/v2/core/workflow";
import { V2Badge, V2Button, V2Text } from "@/v2/shared/components";
import { V2OverviewCard } from "@/v2/shared/components/molecules/v2-overview-card";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { HomeViewCard } from "../../data/homeWorkflowView";

export interface HomeWorkflowCardProps {
  card: HomeViewCard;
  action?: WorkflowCardAction;
  showStageBadge?: boolean;
  onViewGuide: (cardId: string) => void;
  onContextMenu?: (
    cardId: string,
    event: React.MouseEvent<HTMLElement>,
  ) => void;
}

export const HomeWorkflowCard: React.FC<HomeWorkflowCardProps> = ({
  card,
  action,
  showStageBadge = false,
  onViewGuide,
  onContextMenu,
}) => {
  const { t } = useV2Translation();
  const Icon = action?.icon ?? card.target.icon;
  const locked = Boolean(action?.locked);

  const handleOpen = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (locked) {
      onViewGuide(card.id);
      return;
    }
    action?.onActivate?.();
  };

  const handleContext = (e: React.MouseEvent<HTMLElement>) => {
    if (!onContextMenu) return;
    e.preventDefault();
    onContextMenu(card.id, e);
  };

  return (
    <V2OverviewCard
      as="div"
      padding="sm"
      data-testid={`home-card-${card.id}`}
      onContextMenu={handleContext}
      className={cn(
        "group relative flex items-center gap-3 transition-all",
        locked
          ? "opacity-60"
          : "hover:border-border-hover hover:bg-surface-hover",
      )}
    >
      <div
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border/60 dark:border-white/[0.06] bg-muted/40 text-muted-foreground transition-colors",
          !locked &&
            "group-hover:border-border-hover group-hover:text-foreground",
        )}
      >
        {locked ? (
          <Lock
            className="h-4 w-4"
            role="img"
            aria-label={`${card.label}. ${action?.lockedReason ?? ""}`}
          />
        ) : (
          <Icon className="h-4 w-4" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        {locked ? (
          <V2Button
            type="button"
            variant="ghost"
            onClick={() => onViewGuide(card.id)}
            title={action?.lockedReason}
            className="h-auto w-full justify-start p-0 text-left font-medium text-foreground/80 hover:bg-transparent"
          >
            <V2Text
              as="span"
              variant="body-sm"
              weight="medium"
              className="truncate"
            >
              {card.label}
            </V2Text>
          </V2Button>
        ) : (
          <a
            href={action?.href ?? card.target.href}
            onClick={handleOpen}
            aria-label={card.label}
            className="flex items-center gap-1 text-sm font-medium text-foreground after:absolute after:inset-0 focus:outline-none"
          >
            <V2Text
              as="span"
              variant="body-sm"
              weight="medium"
              className="truncate"
            >
              {card.label}
            </V2Text>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
          </a>
        )}
        {showStageBadge && (
          <V2Badge
            variant="secondary"
            className="mt-1 h-4 px-1.5 text-[10px] font-normal text-muted-foreground"
          >
            {card.stageLabel}
          </V2Badge>
        )}
        {!locked && card.purpose && !showStageBadge && (
          <V2Text
            as="span"
            variant="caption"
            color="muted"
            className="mt-0.5 line-clamp-1 text-[11px]"
          >
            {card.purpose}
          </V2Text>
        )}
        {locked && action?.lockedReason && !showStageBadge && (
          <V2Text
            as="span"
            variant="caption"
            color="muted"
            className="block truncate text-[11px]"
          >
            {action.lockedReason}
          </V2Text>
        )}
      </div>

      <V2Button
        variant="ghost"
        size="icon"
        className="relative z-10 h-7 w-7 shrink-0 text-muted-foreground opacity-70 hover:text-foreground hover:opacity-100"
        aria-label={t("v2.home.guide.viewOf", { title: card.label })}
        title={t("v2.home.guide.view", "Xem hướng dẫn")}
        onClick={(e) => {
          e.stopPropagation();
          onViewGuide(card.id);
        }}
      >
        <BookOpen className="h-3.5 w-3.5" />
      </V2Button>
    </V2OverviewCard>
  );
};
