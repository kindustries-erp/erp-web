import * as React from "react";
import { Eye, ExternalLink } from "lucide-react";
import { AppTooltip, V2Button } from "@/v2/shared/components/atoms";
import { V2Popover } from "@/v2/shared/components/molecules/v2-popover";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import type { MiniViewEntry } from "@/v2/shared/stores/useV2MiniViewStore";
import { V2PopoverAlign, V2PopoverSide } from "@/v2/shared/types";
import type { MiniViewResolvedData } from "./V2MiniViewCard.type";
import { V2MiniViewPopoverContent } from "./V2MiniViewPopoverContent";
import { V2MiniViewPopoverWindow } from "./V2MiniViewPopoverWindow";

export interface V2MiniViewFooterProps {
  entry: MiniViewEntry;
  data: MiniViewResolvedData;
  fallbackTitle: string;
  zIndex: number;
  popoverOpen: boolean;
  onPopoverOpenChange: (open: boolean) => void;
  onBringToFront: () => void;
  onOpenFullDrawer?: (tabKey?: string) => void;
  onSelectTab: (tabKey?: string) => void;
}

export const V2MiniViewFooter: React.FC<V2MiniViewFooterProps> = ({
  entry,
  data,
  fallbackTitle,
  zIndex,
  popoverOpen,
  onPopoverOpenChange,
  onBringToFront,
  onOpenFullDrawer,
  onSelectTab,
}) => {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();

  const secondaryTabs = (data.tabs ?? []).slice(1);
  const popoverTitle = data.title || fallbackTitle;
  const closePopoverLabel = t("v2.miniView.closePopover", "Đóng xem nhanh");

  const popoverBody = data.renderPopover ? (
    data.renderPopover({ entry, data, openFullDrawer: onSelectTab })
  ) : (
    <V2MiniViewPopoverContent
      data={data}
      fallbackTitle={fallbackTitle}
      onSelectTab={onSelectTab}
    />
  );

  const previewLabel = t("v2.miniView.previewDetails", "Xem nhanh chi tiết");
  const openFullLabel =
    data.openFullLabel ?? t("v2.miniView.openFullDrawer", "Mở Full Drawer");

  const triggerButton = (
    <AppTooltip
      content={previewLabel}
      side={V2PopoverSide.TOP}
      triggerOnFocus={false}
    >
      <V2Button
        type="button"
        size="icon-xs"
        variant={popoverOpen ? "secondary" : "ghost"}
        onClick={() => onPopoverOpenChange(!popoverOpen)}
        aria-label={previewLabel}
        className="h-7 w-7 text-muted-foreground hover:text-foreground"
      >
        <Eye className="h-3.5 w-3.5" />
      </V2Button>
    </AppTooltip>
  );

  if (
    data.hideQuickPopover &&
    !onOpenFullDrawer &&
    (!data.extraActions || data.extraActions.length === 0)
  ) {
    return null;
  }

  return (
    <div className="flex items-center justify-between gap-1.5 border-t border-border/60 pt-2 mt-auto">
      {data.hideQuickPopover ? (
        <div className="flex items-center gap-1 min-w-0">
          {data.extraActions?.map((act) => (
            <V2Button
              key={act.key}
              type="button"
              size="xs"
              variant="outline"
              onClick={act.onClick}
              className="h-7 px-2 text-xs gap-1"
            >
              {act.icon}
              {act.label}
            </V2Button>
          ))}
        </div>
      ) : isMobile ? (
        <V2Popover
          open={popoverOpen}
          onOpenChange={onPopoverOpenChange}
          persistent
          side={V2PopoverSide.RIGHT}
          align={V2PopoverAlign.START}
          style={{ zIndex: zIndex + 5 }}
          glass={false}
          className="bg-popover border border-border shadow-xl"
          title={popoverTitle}
          closeAriaLabel={closePopoverLabel}
          content={popoverBody}
          trigger={triggerButton}
        />
      ) : (
        <>
          {triggerButton}
          <V2MiniViewPopoverWindow
            open={popoverOpen}
            onClose={() => onPopoverOpenChange(false)}
            title={popoverTitle}
            closeAriaLabel={closePopoverLabel}
            cardBounds={{
              x: entry.x,
              y: entry.y,
              width: entry.width,
              height: entry.height,
            }}
            zIndex={zIndex + 5}
            side={V2PopoverSide.RIGHT}
            align={V2PopoverAlign.START}
            onFocus={onBringToFront}
          >
            {popoverBody}
          </V2MiniViewPopoverWindow>
        </>
      )}

      {onOpenFullDrawer && (
        <div className="flex items-center gap-1 min-w-0">
          {!data.hideQuickPopover &&
            data.extraActions?.map((act) => (
              <V2Button
                key={act.key}
                type="button"
                size="xs"
                variant="outline"
                onClick={act.onClick}
                className="h-7 px-2 text-[11px] gap-1"
              >
                {act.icon}
                {act.label}
              </V2Button>
            ))}
          {secondaryTabs.slice(0, 2).map((tab) => (
            <V2Button
              key={tab.key}
              type="button"
              size="xs"
              variant="outline"
              onClick={() => onSelectTab(tab.key)}
              className="h-7 px-2 text-[11px] hidden sm:inline-flex"
            >
              {tab.label}
            </V2Button>
          ))}
          <AppTooltip
            content={openFullLabel}
            side={V2PopoverSide.TOP}
            triggerOnFocus={false}
          >
            <V2Button
              type="button"
              size="icon-xs"
              variant="secondary"
              onClick={() => onSelectTab(undefined)}
              aria-label={openFullLabel}
              className="h-7 w-7 shrink-0"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </V2Button>
          </AppTooltip>
        </div>
      )}
    </div>
  );
};
