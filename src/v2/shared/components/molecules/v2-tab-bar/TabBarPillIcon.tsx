import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/v2/shared/utils/cn";
import { V2Icon, V2Text, Pin } from "@/v2/shared/components/atoms";
import { getPillIconColorCls } from "./TabBarPillItem.helper";
import {
  V2TabBarVariant,
  type V2TabBarPillVariant,
  type V2TabItemData,
} from "./V2TabBar.type";

interface TabBarPillIconProps {
  tab: V2TabItemData;
  variant: V2TabBarPillVariant;
  isActive: boolean;
  isPinned: boolean;
}

export const TabBarPillIcon: React.FC<TabBarPillIconProps> = ({
  tab,
  variant,
  isActive,
  isPinned,
}) => {
  const effectiveIcon = tab.icon ?? (isPinned ? Pin : undefined);
  if (!effectiveIcon) return null;

  const isHeaderOrSub =
    variant === V2TabBarVariant.SUB || variant === V2TabBarVariant.HEADER;
  const colorCls = getPillIconColorCls({
    variant,
    isActive,
    hasSlidingRule: isHeaderOrSub,
  });

  if (isHeaderOrSub) {
    const showAlways = tab.alwaysShowIcon || isPinned;
    const activeMargin =
      variant === V2TabBarVariant.HEADER ? "mr-1.5" : "mr-0.5";
    const iconCls = cn(
      "shrink-0 transition-all duration-150 ease-out",
      showAlways
        ? isPinned
          ? "w-3.5 h-3.5 opacity-100 mr-0"
          : cn("w-3.5 h-3.5 opacity-100", activeMargin)
        : isActive
          ? cn("w-3.5 h-3.5 opacity-100", activeMargin)
          : "w-0 h-0 opacity-0 overflow-hidden mr-0",
      colorCls,
    );

    if (React.isValidElement(effectiveIcon)) {
      return (
        <V2Text
          as="span"
          color="inherit"
          className={cn(
            "inline-flex items-center justify-center leading-none",
            iconCls,
          )}
        >
          {effectiveIcon}
        </V2Text>
      );
    }
    return (
      <V2Icon
        icon={effectiveIcon as LucideIcon}
        size={14}
        className={iconCls}
      />
    );
  }

  if (React.isValidElement(effectiveIcon)) {
    return (
      <V2Text
        as="span"
        color="inherit"
        className={cn(
          "inline-flex items-center justify-center leading-none shrink-0",
          colorCls,
        )}
      >
        {effectiveIcon}
      </V2Text>
    );
  }
  return (
    <V2Icon
      icon={effectiveIcon as LucideIcon}
      size={14}
      className={cn("shrink-0 h-3.5 w-3.5", colorCls)}
    />
  );
};
