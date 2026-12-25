import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  formatV2TopNavLabel,
  V2_TOP_NAV_ITEM_ACTIVE_CLASS,
  V2_TOP_NAV_ITEM_IDLE_CLASS,
  type V2NavItem,
  type V2NavSectionData,
} from "@/v2/shared/types";
import {
  V2Button,
  V2Text,
  V2Icon,
  ChevronDown,
  ChevronUp,
} from "@/v2/shared/components/atoms";
import {
  MORE_SECTION_ID,
  isSingleDirectSection,
  sectionContainsNavId,
} from "./V2TopNavBar.hook";
import { V2TopNavBarSplitTrigger } from "./V2TopNavBarSplitTrigger";

interface V2TopNavBarNavProps {
  navAreaRef: React.RefObject<HTMLElement>;
  visibleSections: V2NavSectionData[];
  overflowCount: number;
  openSectionId: string | null;
  activeId?: string;
  onSelectSection: (id: string | null) => void;
  onNavigate?: (item: V2NavItem) => void;
  /** Bấm tên nhóm có `processGroup`: mở trang quy trình của nhóm. */
  onSectionOpen?: (section: V2NavSectionData) => void;
}

export const V2TopNavBarNav: React.FC<V2TopNavBarNavProps> = ({
  navAreaRef,
  visibleSections,
  overflowCount,
  openSectionId,
  activeId,
  onSelectSection,
  onNavigate,
  onSectionOpen,
}) => {
  const { t } = useV2Translation();
  const isMoreOpen = openSectionId === MORE_SECTION_ID;

  return (
    <nav
      ref={navAreaRef}
      aria-label={t("v2.topNav.mainNavAria", "Điều hướng chính")}
      className="flex flex-1 min-w-0 items-center gap-1 overflow-hidden px-1"
    >
      {visibleSections.map((sec) => {
        const isDirect = isSingleDirectSection(sec);
        const isOpen = openSectionId === sec.id;
        const isSectionActive = sectionContainsNavId(sec, activeId);
        const label = formatV2TopNavLabel(
          sec.label ?? sec.items[0]?.label ?? "",
        );

        if (!isDirect && sec.processGroup && onSectionOpen) {
          return (
            <V2TopNavBarSplitTrigger
              key={sec.id}
              sectionId={sec.id}
              label={label}
              isOpen={isOpen}
              isActive={isSectionActive}
              onLabelClick={() => {
                onSelectSection(null);
                onSectionOpen(sec);
              }}
              onToggle={() => onSelectSection(isOpen ? null : sec.id)}
              onMouseEnter={() => {
                if (openSectionId) onSelectSection(sec.id);
              }}
            />
          );
        }

        return (
          <V2Button
            key={sec.id}
            type="button"
            variant="ghost"
            size="sm"
            data-testid={`top-nav-trigger-${sec.id}`}
            aria-expanded={isDirect ? undefined : isOpen}
            onClick={() => {
              if (isDirect) {
                onSelectSection(null);
                onNavigate?.(sec.items[0]);
              } else {
                onSelectSection(isOpen ? null : sec.id);
              }
            }}
            onMouseEnter={() => {
              if (openSectionId && !isDirect) {
                onSelectSection(sec.id);
              }
            }}
            className={cn(
              "h-7 px-2.5 whitespace-nowrap shrink-0 gap-1.5 transition-colors",
              isOpen || isSectionActive
                ? V2_TOP_NAV_ITEM_ACTIVE_CLASS
                : V2_TOP_NAV_ITEM_IDLE_CLASS,
            )}
            rightIcon={
              !isDirect ? (
                <V2Icon
                  icon={isOpen ? ChevronUp : ChevronDown}
                  size={14}
                  className="opacity-75"
                />
              ) : undefined
            }
          >
            <V2Text
              as="span"
              variant="body"
              className="text-base text-inherit font-inherit"
            >
              {label}
            </V2Text>
          </V2Button>
        );
      })}

      {overflowCount > 0 && (
        <V2Button
          type="button"
          variant="ghost"
          size="sm"
          data-testid="top-nav-trigger-more"
          aria-expanded={isMoreOpen}
          onClick={() => onSelectSection(isMoreOpen ? null : MORE_SECTION_ID)}
          className={cn(
            "h-7 px-2.5 whitespace-nowrap shrink-0 gap-1.5 transition-colors",
            isMoreOpen
              ? V2_TOP_NAV_ITEM_ACTIVE_CLASS
              : V2_TOP_NAV_ITEM_IDLE_CLASS,
          )}
          rightIcon={
            <V2Icon
              icon={isMoreOpen ? ChevronUp : ChevronDown}
              size={14}
              className="opacity-75"
            />
          }
        >
          <V2Text
            as="span"
            variant="body"
            className="text-base text-inherit font-inherit"
          >
            {t("v2.topNav.more", "Thêm")}
          </V2Text>
        </V2Button>
      )}
    </nav>
  );
};
