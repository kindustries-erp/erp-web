import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Icon, Layers } from "@/v2/shared/components/atoms/v2-icon";
import { AppTooltip } from "@/v2/shared/components/atoms/v2-tooltip";
import { V2Kbd } from "@/v2/shared/components/atoms/v2-kbd";
import {
  V2_TAB_SHORTCUTS,
  formatV2ShortcutLabel,
  isV2MacPlatform,
} from "@/v2/shared/constants";

export interface V2StatusBarTabCountTriggerProps extends React.HTMLAttributes<HTMLSpanElement> {
  count: number | undefined;
  hasTabsList: boolean;
}

/**
 * Nút "N tabs" ở status bar, tooltip kèm gợi ý phím Alt+T (hoặc ⌥T trên Mac).
 * Nhận và chuyển props xuống `span` (Popover cần ref và onClick để gắn trigger).
 */
export const V2StatusBarTabCountTrigger = React.forwardRef<
  HTMLSpanElement,
  V2StatusBarTabCountTriggerProps
>(({ count, hasTabsList, className, ...props }, ref) => {
  const { t } = useV2Translation();
  const openTabsTooltip = t(
    "v2.statusBar.openTabsTooltip",
    "Quản lý danh sách tab đang mở",
  );
  const shortcutHintLabel = t("v2.statusBar.shortcutLabel", "Phím tắt");
  const tabCountTooltip = (
    <span className="inline-flex items-center gap-1.5">
      {openTabsTooltip}
      <span className="opacity-70">· {shortcutHintLabel}</span>
      <V2Kbd
        keys={formatV2ShortcutLabel(
          V2_TAB_SHORTCUTS.openTabs,
          isV2MacPlatform(),
        )}
      />
    </span>
  );

  return (
    <span
      ref={ref}
      className={["hidden md:inline-flex", className].filter(Boolean).join(" ")}
      {...props}
    >
      <AppTooltip content={tabCountTooltip} side="top" triggerOnFocus={false}>
        <V2Button
          type="button"
          variant="ghost"
          size="xs"
          data-testid="status-bar-tabs-trigger"
          disabled={!hasTabsList}
          className={
            hasTabsList
              ? "inline-flex h-5 items-center gap-1 opacity-85 hover:opacity-100 hover:text-foreground hover:bg-surface-hover rounded px-1.5 cursor-pointer transition-colors leading-none"
              : "inline-flex h-5 items-center gap-1 opacity-80 leading-none px-0 cursor-default disabled:opacity-80"
          }
        >
          <V2Icon icon={Layers} size={11} aria-hidden="true" />
          <V2Text
            as="span"
            variant="caption"
            className="text-[11px] leading-none tabular-nums text-inherit"
          >
            {count} {t("v2.statusBar.tabsUnit", "tabs")}
          </V2Text>
        </V2Button>
      </AppTooltip>
    </span>
  );
});
V2StatusBarTabCountTrigger.displayName = "V2StatusBarTabCountTrigger";
