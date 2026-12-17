import * as React from "react";

import { cn } from "@/v2/shared/utils/cn";
import { useV2SectionNav } from "./V2SectionNav.hook";
import { useV2SectionCompact } from "./V2SectionNav.compact.hook";
import { useV2SectionIndicator } from "./V2SectionNav.indicator.hook";
import { useV2SectionNavKeyboard } from "./V2SectionNav.keyboard.hook";
import { V2SectionNavLink } from "./V2SectionNavLink";
import { V2SectionNavSummary } from "./V2SectionNavSummary";
import {
  V2SectionNavVariant,
  V2SectionStatus,
  type V2SectionNavProps,
} from "./V2SectionNav.type";

/** Class của thanh dính đầu thân form (`body`). Header không dùng: thanh nằm trên header drawer. */
const V2_SECTION_NAV_BODY_CLASS = cn(
  // Lề âm bù padding thân drawer (12/16/18px) và gap-3 của form: nút mục cách vạch tab
  // và cách nhóm đầu đều 12px. Mốc dính (top) phải âm đúng bằng lề trên, nếu không sticky
  // giữ nav ở mép padding và lề âm không có tác dụng.
  "sticky z-20 -mb-1 -mt-1 -top-1 sm:-mt-2 sm:-top-2 md:-mt-[10px] md:-top-[10px]",
  "[--v2-section-nav-bg:var(--drawer-bg,var(--background))] bg-[color:var(--v2-section-nav-bg)]",
  // Sticky dính ở mép padding của khung cuộn: bóng cùng màu nền che khe phía trên thanh.
  "shadow-[0_-18px_0_0_var(--v2-section-nav-bg)]",
);

/**
 * Thanh mục lục dính đầu vùng cuộn (không phải tab): các mục nối nhau bằng vạch, mỗi mục có vòng
 * trạng thái (số thứ tự, vòng tiến độ, ✓, lỗi), nền pill trượt sau mục đang xem, ô tổng kết ở cuối.
 * Thiếu chỗ thì tự thu gọn (chỉ mục đang xem có chữ).
 * Màu theo tone chung (`v2Tone`) nên khớp badge và theme. Dùng khi các nhóm thuộc cùng một form.
 */
export const V2SectionNav: React.FC<V2SectionNavProps> = ({
  items,
  ariaLabel,
  className,
  variant = V2SectionNavVariant.BODY,
  scrollRootRef,
  "data-testid": testId = "v2-section-nav",
  activeKey,
  onSelect,
}) => {
  const inHeader = variant === V2SectionNavVariant.HEADER;
  const spy = useV2SectionNav(
    items.map((i) => i.key),
    scrollRootRef,
  );
  const { navRef } = spy;
  const active = activeKey ?? spy.active;
  const jump = (key: string) => {
    onSelect?.(key);
    spy.jump(key);
  };
  const scrollerRef = React.useRef<HTMLDivElement>(null);
  const labelsId = items.map((i) => i.shortLabel ?? i.label).join("|");
  const compact = useV2SectionCompact(
    scrollerRef,
    `${labelsId}#${active ?? ""}`,
  );
  const { indicatorRef } = useV2SectionIndicator(
    scrollerRef,
    active,
    `${labelsId}#${compact}`,
  );
  const onKeyDown = useV2SectionNavKeyboard();

  return (
    <nav
      ref={navRef}
      aria-label={ariaLabel}
      data-testid={testId}
      data-compact={compact || undefined}
      data-variant={variant}
      className={cn(
        inHeader ? "min-w-0 flex-1 overflow-hidden" : V2_SECTION_NAV_BODY_CLASS,
        className,
      )}
    >
      <div className="flex items-center gap-1.5">
        <div
          ref={scrollerRef}
          onKeyDown={onKeyDown}
          className={cn(
            // px-px: chừa 1px hai bên để viền (ring) của pill ở mục đầu/cuối không bị khung cắt.
            "relative flex min-w-0 flex-1 items-center overflow-hidden px-px",
            inHeader ? "gap-0.5 py-0.5" : "gap-0.5 py-1 sm:gap-1",
          )}
        >
          <div
            ref={indicatorRef}
            aria-hidden="true"
            data-testid="v2-section-nav-indicator"
            className={cn(
              "pointer-events-none absolute left-0 top-0 z-0 rounded-md bg-muted opacity-0 shadow-sm ring-1 ring-border will-change-transform",
              "transition-[transform,width,height,opacity] duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            )}
          />
          {items.map((item, i) => (
            <V2SectionNavLink
              key={item.key}
              item={item}
              index={i + 1}
              current={item.key === active}
              prevDone={items[i - 1]?.status === V2SectionStatus.COMPLETE}
              compact={compact}
              dense={inHeader}
              onJump={jump}
            />
          ))}
        </div>
        <V2SectionNavSummary items={items} onJump={jump} />
      </div>
    </nav>
  );
};
V2SectionNav.displayName = "V2SectionNav";
