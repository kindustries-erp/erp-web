import * as React from "react";

/**
 * Tự thu gọn thanh mục lục khi không đủ chỗ: đo độ rộng cần cho dạng đầy đủ (mọi mục có chữ);
 * vượt khung thì bật `compact` (chỉ mục đang xem có chữ), khung rộng lại đủ thì tắt.
 * `layoutId` đổi (danh sách hoặc nhãn đổi) thì đo lại từ dạng đầy đủ.
 */
export function useV2SectionCompact(
  scrollerRef: React.RefObject<HTMLElement | null>,
  layoutId: string,
) {
  const [compact, setCompact] = React.useState(false);
  const fullWidth = React.useRef(0);

  React.useLayoutEffect(() => {
    fullWidth.current = 0;
    setCompact(false);
  }, [layoutId]);

  React.useLayoutEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const check = () => {
      if (!compact) {
        fullWidth.current = el.scrollWidth;
        if (el.scrollWidth > el.clientWidth + 1) setCompact(true);
      } else if (fullWidth.current && el.clientWidth >= fullWidth.current) {
        setCompact(false);
      }
    };
    check();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [scrollerRef, compact, layoutId]);

  return compact;
}
