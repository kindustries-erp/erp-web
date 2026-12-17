import * as React from "react";
import { Sheet, SheetContent, SheetTitle } from "@/v2/shared/ui/sheet";
import { cn } from "@/v2/shared/utils/cn";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatV2TopNavLabel, type V2NavItem } from "@/v2/shared/types";
import {
  V2Button,
  V2Input,
  V2Text,
  V2Icon,
  ChevronDown,
  ChevronUp,
  Search,
  X,
} from "@/v2/shared/components/atoms";
import type { V2TopNavMobileDrawerProps } from "./V2TopNavMobileDrawer.type";
import {
  flattenMobileNavItems,
  useV2TopNavMobileDrawer,
} from "./V2TopNavMobileDrawer.hook";

export const V2TopNavMobileDrawer: React.FC<V2TopNavMobileDrawerProps> = ({
  open,
  onOpenChange,
  sections,
  activeId,
  appName,
  onNavigate,
  onItemContextMenu,
}) => {
  const { t } = useV2Translation();
  const {
    query,
    setQuery,
    expandedId,
    setExpandedId,
    normalizedQuery,
    filteredSections,
  } = useV2TopNavMobileDrawer(open, sections);

  const handleSelect = (item: V2NavItem) => {
    onNavigate?.(item);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="top"
        hideCloseButton
        data-testid="v2-top-nav-mobile-drawer"
        className="w-full max-w-full max-h-[88dvh] flex flex-col p-0 rounded-b-3xl border-b border-border bg-[color:var(--popup-bg,var(--surface))] text-foreground pt-[env(safe-area-inset-top,0px)]"
      >
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[color:var(--item-border,var(--border))]">
          <SheetTitle className="text-base font-semibold text-foreground truncate">
            {appName ?? t("v2.topNav.mobileMenuTitle", "Điều hướng hệ thống")}
          </SheetTitle>
          <V2Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t("v2.common.close", "Đóng")}
            onClick={() => onOpenChange(false)}
            className="min-h-[44px] min-w-[44px] rounded-full touch-manipulation active:scale-[0.98]"
          >
            <V2Icon icon={X} size={20} />
          </V2Button>
        </div>

        <div className="px-4 py-3 border-b border-[color:var(--item-border,var(--border))]">
          <V2Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("v2.topNav.searchPlaceholder", "Tìm chức năng...")}
            leftIcon={
              <V2Icon icon={Search} size={16} className="text-muted-fg" />
            }
            className="h-11 text-base sm:text-sm rounded-md bg-[color:var(--surface-hover)]"
          />
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1.5 pb-[calc(env(safe-area-inset-bottom,0px)+1rem)]">
          {filteredSections.length === 0 ? (
            <V2Text
              variant="body-sm"
              color="muted"
              className="block py-8 text-center"
            >
              {t("v2.topNav.emptyResult", "Không tìm thấy chức năng phù hợp")}
            </V2Text>
          ) : (
            filteredSections.map((sec) => {
              const leaves = flattenMobileNavItems(sec.items);
              const isOpen = Boolean(normalizedQuery) || expandedId === sec.id;
              return (
                <div
                  key={sec.id}
                  className="rounded-2xl border border-[color:var(--item-border,var(--border))] bg-[color:var(--background)] overflow-hidden"
                >
                  <V2Button
                    type="button"
                    variant="ghost"
                    onClick={() =>
                      setExpandedId(isOpen && !normalizedQuery ? null : sec.id)
                    }
                    className="w-full min-h-[44px] justify-between px-3.5 py-2.5 rounded-none touch-manipulation"
                  >
                    <V2Text
                      variant="body"
                      weight="semibold"
                      className="text-sm text-inherit"
                    >
                      {formatV2TopNavLabel(sec.label ?? leaves[0]?.label)}
                    </V2Text>
                    <V2Icon
                      icon={isOpen ? ChevronUp : ChevronDown}
                      size={16}
                      className="text-muted-fg"
                    />
                  </V2Button>
                  {isOpen && (
                    <div className="px-2 pb-2 space-y-1">
                      {leaves.map((item) => {
                        const isActive = activeId === item.id;
                        return (
                          <V2Button
                            key={item.id}
                            type="button"
                            variant="ghost"
                            data-testid={`top-nav-mobile-item-${item.id}`}
                            onClick={() => handleSelect(item)}
                            onContextMenu={(e) => onItemContextMenu?.(item, e)}
                            className={cn(
                              "w-full min-h-[44px] justify-start gap-3 px-3 rounded-xl touch-manipulation active:scale-[0.98]",
                              isActive
                                ? "bg-[color:var(--sidebar-active-bg,var(--surface-hover))] text-foreground font-semibold"
                                : "text-foreground/85 hover:bg-surface-hover",
                            )}
                          >
                            <V2Icon
                              icon={item.icon}
                              size={17}
                              className="shrink-0"
                            />
                            <V2Text
                              as="span"
                              variant="body-sm"
                              truncate
                              className="text-inherit font-inherit flex-1 text-left"
                            >
                              {item.label}
                            </V2Text>
                          </V2Button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};

V2TopNavMobileDrawer.displayName = "V2TopNavMobileDrawer";
