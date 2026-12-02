import * as React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { useSlidingTabIndicator } from "./useSlidingTabIndicator";

/** jsdom không dàn trang nên gán kích thước tay. */
const layout = (el: HTMLElement | null, values: Record<string, number>) => {
  if (!el) return;
  for (const [key, value] of Object.entries(values)) {
    Object.defineProperty(el, key, { configurable: true, value });
  }
};

function Strip({ scrollLeft }: { scrollLeft: number }) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const indicatorRef = React.useRef<HTMLDivElement>(null);
  useSlidingTabIndicator({ containerRef, indicatorRef, activeKey: "b" });
  return (
    <div
      ref={(el) => {
        containerRef.current = el;
        layout(el, { scrollLeft });
      }}
    >
      <div ref={indicatorRef} data-testid="indicator" />
      <button
        role="tab"
        aria-selected="true"
        ref={(el) =>
          layout(el, {
            offsetLeft: 212,
            offsetTop: 2,
            offsetWidth: 164,
            offsetHeight: 28,
          })
        }
      />
    </div>
  );
}

describe("useSlidingTabIndicator", () => {
  it.each([0, 63])(
    "đặt nền đúng vị trí tab khi thanh đã cuộn %ipx",
    (scrollLeft) => {
      render(<Strip scrollLeft={scrollLeft} />);
      const { style } = screen.getByTestId("indicator");
      expect(style.left).toBe("212px");
      expect(style.width).toBe("164px");
    },
  );
});
