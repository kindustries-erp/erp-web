import * as React from "react";

const ITEM = "[data-section-nav-item]";

/**
 * Điều hướng bàn phím trong thanh mục lục (roving tabindex): ←/→ sang mục kề, Home/End về đầu/cuối.
 * Chỉ chuyển focus; Enter/Space là click thường của nút nên cuộn tới nhóm.
 */
export function useV2SectionNavKeyboard() {
  return React.useCallback((event: React.KeyboardEvent<HTMLElement>) => {
    const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
    if (!keys.includes(event.key)) return;
    const items = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(ITEM),
    );
    const from = items.indexOf(document.activeElement as HTMLElement);
    if (from < 0 || !items.length) return;
    event.preventDefault();
    const last = items.length - 1;
    const to =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? last
          : event.key === "ArrowRight"
            ? Math.min(from + 1, last)
            : Math.max(from - 1, 0);
    items.forEach((el, i) => (el.tabIndex = i === to ? 0 : -1));
    items[to].focus();
  }, []);
}
