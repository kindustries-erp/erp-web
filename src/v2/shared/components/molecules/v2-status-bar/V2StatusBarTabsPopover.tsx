import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  V2Badge,
  V2BadgeSize,
  V2BadgeVariant,
} from "@/v2/shared/components/atoms/v2-badge";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import {
  V2Icon,
  Eye,
  EyeOff,
  Layers,
} from "@/v2/shared/components/atoms/v2-icon";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Kbd } from "@/v2/shared/components/atoms/v2-kbd";
import {
  V2_TAB_SHORTCUTS,
  formatV2ShortcutLabel,
  isV2MacPlatform,
} from "@/v2/shared/constants";
import { V2Popover } from "@/v2/shared/components/molecules/v2-popover";
import type { V2TabEntry } from "../v2-tab-bar";
import { V2StatusBarTabsPopoverItem } from "./V2StatusBarTabsPopoverItem";

export interface V2StatusBarTabsPopoverProps {
  trigger: React.ReactNode;
  tabs: V2TabEntry[];
  activeTabId?: string;
  showTabBar?: boolean;
  onToggleTabBar?: () => void;
  onTabSelect?: (tabId: string) => void;
  onTabClose?: (tabId: string) => void;
  onTabPinToggle?: (tabId: string) => void;
  onTabOpenExternal?: (tabId: string) => void;
  /** Mở/đóng popover từ bên ngoài (phím tắt). Không truyền thì popover tự quản lý trạng thái. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** Popover danh sách tab đang mở ở Footer Status Bar, kèm nút ẩn/hiện Tab Bar, ghim, mở liên kết mới và đóng tab. */
export const V2StatusBarTabsPopover: React.FC<V2StatusBarTabsPopoverProps> = ({
  trigger,
  tabs,
  activeTabId,
  showTabBar = true,
  onToggleTabBar,
  onTabSelect,
  onTabClose,
  onTabPinToggle,
  onTabOpenExternal,
  open: controlledOpen,
  onOpenChange,
}) => {
  const { t } = useV2Translation();
  const [internalOpen, setInternalOpen] = React.useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  const toggleTabBarLabel = showTabBar
    ? t("v2.statusBar.tabsPopoverHideTabBar", "Ẩn thanh tab")
    : t("v2.statusBar.tabsPopoverShowTabBar", "Hiện thanh tab");
  const toggleShortcutKeys = formatV2ShortcutLabel(
    V2_TAB_SHORTCUTS.toggleTabBar,
    isV2MacPlatform(),
  );

  const content = (
    <div
      data-testid="status-bar-tabs-popover"
      className="w-full flex flex-col gap-2"
    >
      <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[color:var(--item-border-subtle,var(--border))]">
        <div className="flex items-center gap-1.5 min-w-0">
          <V2Icon
            icon={Layers}
            size={13}
            className="text-primary shrink-0"
            aria-hidden="true"
          />
          <V2Text
            as="span"
            variant="body-sm"
            weight="semibold"
            className="truncate"
          >
            {t("v2.statusBar.tabsPopoverTitle", "Tab đang mở")}
          </V2Text>
          <V2Badge variant={V2BadgeVariant.SECONDARY} size={V2BadgeSize.XS}>
            {tabs.length}
          </V2Badge>
        </div>

        {onToggleTabBar && (
          <V2Button
            type="button"
            variant="ghost"
            size="xs"
            data-testid="status-bar-toggle-tabbar"
            onClick={onToggleTabBar}
            aria-label={toggleTabBarLabel}
            title={toggleTabBarLabel}
            className="h-6 px-2 gap-1 text-[11px] font-medium text-muted-fg hover:text-foreground shrink-0"
          >
            <V2Icon
              icon={showTabBar ? EyeOff : Eye}
              size={12}
              aria-hidden="true"
            />
            <V2Text
              as="span"
              variant="caption"
              className="text-[11px] font-medium text-inherit"
            >
              {toggleTabBarLabel}
            </V2Text>
            <V2Kbd keys={toggleShortcutKeys} aria-hidden="true" />
          </V2Button>
        )}
      </div>

      {tabs.length === 0 ? (
        <V2Text
          as="p"
          variant="caption"
          color="muted"
          className="py-4 text-center"
        >
          {t("v2.statusBar.tabsPopoverEmpty", "Chưa có tab nào đang mở")}
        </V2Text>
      ) : (
        <div className="flex flex-col gap-0.5 max-h-[320px] overflow-y-auto pr-0.5">
          {tabs.map((tab) => {
            const tabId = (tab.id ?? tab.key) || "";
            return (
              <V2StatusBarTabsPopoverItem
                key={tabId}
                tab={tab}
                tabId={tabId}
                isActive={Boolean(tabId && tabId === activeTabId)}
                onSelect={() => {
                  onTabSelect?.(tabId);
                  setOpen(false);
                }}
                onPinToggle={onTabPinToggle}
                onOpenExternal={onTabOpenExternal}
                onClose={onTabClose}
              />
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <V2Popover
      open={open}
      onOpenChange={setOpen}
      trigger={trigger}
      content={content}
      side="top"
      align="end"
      sideOffset={8}
      glass
      hideCloseButton
      className="w-[340px] max-w-[calc(100vw-24px)] p-3"
    />
  );
};
V2StatusBarTabsPopover.displayName = "V2StatusBarTabsPopover";
