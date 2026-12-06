import * as React from "react";

import { V2_TONE_FILL_CLASS, V2Tone } from "@/v2/shared/constants/v2Tone";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { V2Button } from "../../atoms/v2-button";
import { V2Divider } from "../../atoms/v2-divider";
import { V2Text } from "../../atoms/v2-text";
import { V2Tooltip } from "../../atoms/v2-tooltip";
import { V2SectionNavMarker } from "./V2SectionNavMarker";
import { V2SectionStatus, type V2SectionNavItem } from "./V2SectionNav.type";

interface V2SectionNavLinkProps {
  item: V2SectionNavItem;
  index: number;
  current: boolean;
  /** Mục trước đã đủ thông tin: vạch nối phía trước tô màu success. */
  prevDone: boolean;
  /** Thanh đang thu gọn: chỉ mục đang xem hiện chữ. */
  compact: boolean;
  /** Nút thấp hơn (h-7), dùng khi nav nằm trên header drawer. */
  dense?: boolean;
  onJump: (key: string) => void;
}

/** Vạch nối giữa hai mục; tô dần màu success khi mục trước đã đủ thông tin. */
const Connector: React.FC<{ done: boolean; dense?: boolean }> = ({
  done,
  dense = false,
}) => (
  <V2Divider
    orientation="horizontal"
    data-section-nav-connector={done ? "done" : "todo"}
    className={cn(
      "relative h-[2px] shrink-0 overflow-hidden rounded-full",
      dense ? "w-1.5 sm:w-2" : "w-3 sm:w-4",
    )}
  >
    <span
      className={cn(
        "absolute inset-0 origin-left transition-transform duration-500 ease-out motion-reduce:transition-none",
        V2_TONE_FILL_CLASS[V2Tone.SUCCESS],
        done ? "scale-x-100" : "scale-x-0",
      )}
    />
  </V2Divider>
);

/**
 * Một mục của thanh mục lục: vạch nối, vòng trạng thái và nhãn (ngắn); tooltip nêu tên đầy đủ và trạng thái.
 * Chỉ mục đang xem nhận Tab (roving tabindex); phím mũi tên do thanh xử lý.
 */
export const V2SectionNavLink: React.FC<V2SectionNavLinkProps> = ({
  item,
  index,
  current,
  prevDone,
  compact,
  dense = false,
  onJump,
}) => {
  const { t } = useV2Translation();
  const statusText = item.status
    ? t(`v2.sectionNav.status.${item.status}`)
    : "";
  const tip = statusText
    ? `${item.label}: ${statusText}${item.hint ? ` (${item.hint})` : ""}`
    : item.label;
  const error = item.status === V2SectionStatus.ERROR;
  const showLabel = dense ? current : !compact || current;
  const displayLabel = current ? item.label : (item.shortLabel ?? item.label);
  const srText = `${item.label}${statusText ? `, ${statusText}` : ""}${item.hint ? `: ${item.hint}` : ""}${current && statusText ? `, ${t("v2.sectionNav.current")}` : ""}`;

  return (
    <>
      {index > 1 && <Connector done={prevDone} dense={dense} />}
      <V2Tooltip content={tip} delayDuration={200} side="bottom">
        <V2Button
          type="button"
          variant="ghost"
          size="sm"
          tabIndex={current ? 0 : -1}
          aria-current={current ? "location" : undefined}
          data-section-nav-item={item.key}
          data-label={item.label}
          data-status={item.status ?? "none"}
          onClick={() => onJump(item.key)}
          className={cn(
            "relative z-10 shrink-0 rounded-md text-xs max-sm:min-h-11 max-sm:min-w-11",
            dense ? "h-7 gap-1 px-1" : "h-8 gap-1.5 px-1.5",
            "hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]",
            showLabel && (dense ? "pr-2" : "pr-2.5"),
            current ? "font-semibold hover:bg-transparent" : "font-medium",
            error
              ? "text-destructive hover:text-destructive"
              : current
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground",
          )}
        >
          <V2SectionNavMarker
            key={item.status ?? "none"}
            index={index}
            icon={item.icon}
            status={item.status}
            progress={item.progress}
            current={current}
          />
          {showLabel && (
            <V2Text
              as="span"
              variant="body-sm"
              color="inherit"
              aria-hidden="true"
              data-section-nav-label
              className={cn(
                "whitespace-nowrap",
                dense && "max-w-[140px] truncate",
              )}
            >
              {displayLabel}
            </V2Text>
          )}
          <V2Text as="span" className="sr-only">
            {srText}
          </V2Text>
        </V2Button>
      </V2Tooltip>
    </>
  );
};
V2SectionNavLink.displayName = "V2SectionNavLink";
