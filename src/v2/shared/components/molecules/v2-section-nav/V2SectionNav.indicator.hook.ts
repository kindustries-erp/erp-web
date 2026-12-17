import * as React from "react";

const ACTIVE_ITEM = '[data-section-nav-item][aria-current="location"]';

/**
 * Nền pill trượt sau mục đang xem: đặt vị trí và kích thước theo nút đang xem (pill nằm trong
 * khung cuộn ngang nên cuộn cùng mục). Khi thanh tràn ngang (mobile), cuộn mục đang xem vào giữa.
 * `layoutKey` đổi (thu gọn, nhãn) thì đặt lại vì độ rộng nút đổi.
 */
export function useV2SectionIndicator(
  scrollerRef: React.RefObject<HTMLDivElement | null>,
  active: string | null,
  layoutKey = "",
) {
  const indicatorRef = React.useRef<HTMLDivElement>(null);

  const place = React.useCallback(() => {
    const scroller = scrollerRef.current;
    const bar = indicatorRef.current;
    if (!scroller || !bar) return;
    const item = scroller.querySelector<HTMLElement>(ACTIVE_ITEM);
    if (!item || item.offsetWidth < 4) {
      bar.style.opacity = "0";
      return;
    }
    // Lần đặt đầu tiên: nhảy thẳng tới chỗ, không trượt từ góc trái.
    const first = bar.dataset.ready !== "true";
    if (first) bar.style.transition = "none";
    bar.style.opacity = "1";
    // Trượt bằng transform (GPU), không đổi left/top nên không bắt trình duyệt tính lại bố cục.
    bar.style.transform = `translate3d(${item.offsetLeft}px, ${item.offsetTop}px, 0)`;
    bar.style.width = `${item.offsetWidth}px`;
    bar.style.height = `${item.offsetHeight}px`;
    if (first) {
      void bar.offsetWidth; // chốt vị trí trước khi bật lại hiệu ứng
      bar.style.transition = "";
      bar.dataset.ready = "true";
    }
  }, [scrollerRef]);

  React.useLayoutEffect(() => {
    place();
    const scroller = scrollerRef.current;
    const item = scroller?.querySelector<HTMLElement>(ACTIVE_ITEM);
    if (!scroller || !item || scroller.scrollWidth <= scroller.clientWidth)
      return;
    const left =
      item.offsetLeft - (scroller.clientWidth - item.offsetWidth) / 2;
    scroller.scrollTo?.({ left: Math.max(left, 0), behavior: "smooth" });
  }, [active, layoutKey, place]);

  React.useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(place);
    ro.observe(scroller);
    return () => ro.disconnect();
  }, [scrollerRef, place]);

  return { indicatorRef, place };
}
