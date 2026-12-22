import * as React from "react";

export interface UseSlidingTabIndicatorOptions {
  containerRef: React.RefObject<HTMLDivElement | null>;
  indicatorRef: React.RefObject<HTMLDivElement | null>;
  activeKey?: string;
  enabled?: boolean;
  extraDeps?: React.DependencyList;
}

export function useSlidingTabIndicator({
  containerRef,
  indicatorRef,
  activeKey,
  enabled = true,
  extraDeps = [],
}: UseSlidingTabIndicatorOptions) {
  const updateIndicator = React.useCallback(() => {
    if (!enabled) return;
    const container = containerRef.current;
    const indicator = indicatorRef.current;
    if (!container || !indicator) return;

    const activeEl = container.querySelector<HTMLElement>(
      `[role="tab"][aria-selected="true"], [role="tab"][data-active="true"]`,
    );
    if (!activeEl || activeEl.offsetWidth < 4) {
      indicator.style.opacity = "0";
      indicator.style.width = "0px";
      indicator.style.left = "0px";
      return;
    }

    // Indicator nằm trong `container` nên cuộn cùng tab: không trừ `scrollLeft`.
    indicator.style.opacity = "1";
    indicator.style.width = `${activeEl.offsetWidth}px`;
    indicator.style.height = `${activeEl.offsetHeight}px`;
    indicator.style.left = `${activeEl.offsetLeft}px`;
    indicator.style.top = `${activeEl.offsetTop}px`;
  }, [enabled, containerRef, indicatorRef]);

  const wasEnabledRef = React.useRef(enabled);

  React.useLayoutEffect(() => {
    if (!enabled) {
      wasEnabledRef.current = false;
      return;
    }
    const indicator = indicatorRef.current;
    const justReEnabled = !wasEnabledRef.current;
    wasEnabledRef.current = true;

    if (justReEnabled && indicator) {
      indicator.style.transition = "none";
      updateIndicator();
      void indicator.offsetWidth;
      indicator.style.transition = "";
      return;
    }

    updateIndicator();
  }, [enabled, activeKey, updateIndicator, indicatorRef, ...extraDeps]);

  React.useLayoutEffect(() => {
    if (!enabled) return;
    const container = containerRef.current;
    if (!container) return;

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(updateIndicator)
        : null;
    if (ro) {
      ro.observe(container);
      Array.from(
        container.querySelectorAll<HTMLElement>('[role="tab"]'),
      ).forEach((el) => ro.observe(el));
    }

    const mo =
      typeof MutationObserver !== "undefined"
        ? new MutationObserver(() => {
            if (ro) {
              Array.from(
                container.querySelectorAll<HTMLElement>('[role="tab"]'),
              ).forEach((el) => ro.observe(el));
            }
            updateIndicator();
          })
        : null;
    mo?.observe(container, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-selected", "data-active"],
    });

    window.addEventListener("resize", updateIndicator);

    return () => {
      ro?.disconnect();
      mo?.disconnect();
      window.removeEventListener("resize", updateIndicator);
    };
  }, [enabled, activeKey, containerRef, updateIndicator, ...extraDeps]);

  return { updateIndicator };
}
