import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  V2_TOP_NAV_ITEM_ACTIVE_CLASS,
  V2_TOP_NAV_ITEM_IDLE_CLASS,
} from "@/v2/shared/types";
import {
  V2Button,
  V2Text,
  V2Icon,
  ChevronDown,
  ChevronUp,
} from "@/v2/shared/components/atoms";

interface V2TopNavBarSplitTriggerProps {
  sectionId: string;
  label: string;
  isOpen: boolean;
  isActive: boolean;
  /** Bấm tên nhóm: mở trang quy trình của nhóm. */
  onLabelClick: () => void;
  /** Bấm mũi tên: mở hoặc đóng menu con. */
  onToggle: () => void;
  onMouseEnter: () => void;
}

/** Nhóm có trang quy trình: tên nhóm và mũi tên là hai nút riêng. */
export const V2TopNavBarSplitTrigger: React.FC<
  V2TopNavBarSplitTriggerProps
> = ({
  sectionId,
  label,
  isOpen,
  isActive,
  onLabelClick,
  onToggle,
  onMouseEnter,
}) => {
  const { t } = useV2Translation();
  const tone =
    isOpen || isActive
      ? V2_TOP_NAV_ITEM_ACTIVE_CLASS
      : V2_TOP_NAV_ITEM_IDLE_CLASS;

  return (
    <div
      className="flex shrink-0 items-center"
      onMouseEnter={onMouseEnter}
      data-testid={`top-nav-split-${sectionId}`}
    >
      <V2Button
        type="button"
        variant="ghost"
        size="sm"
        data-testid={`top-nav-label-${sectionId}`}
        title={t("v2.nav.openProcess", { section: label })}
        onClick={onLabelClick}
        className={cn(
          "h-7 whitespace-nowrap rounded-r-none pl-2.5 pr-1.5 transition-colors",
          tone,
        )}
      >
        <V2Text
          as="span"
          variant="body"
          className="text-base text-inherit font-inherit"
        >
          {label}
        </V2Text>
      </V2Button>
      <V2Button
        type="button"
        variant="ghost"
        size="sm"
        data-testid={`top-nav-trigger-${sectionId}`}
        aria-expanded={isOpen}
        aria-label={t("v2.nav.toggleSection", { section: label })}
        onClick={onToggle}
        className={cn("h-7 rounded-l-none px-1 transition-colors", tone)}
      >
        <V2Icon
          icon={isOpen ? ChevronUp : ChevronDown}
          size={14}
          className="opacity-75"
        />
      </V2Button>
    </div>
  );
};
