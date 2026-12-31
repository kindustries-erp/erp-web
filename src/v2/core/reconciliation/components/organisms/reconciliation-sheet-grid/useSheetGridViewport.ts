import * as React from "react";
import { sheetWindow } from "../../../domain/rules/sheetGrid.rule";
import { SHEET_ROW_HEIGHT } from "./sheetGridMetrics";

/** Khi chưa đo được khung (lần vẽ đầu). */
const FALLBACK_HEIGHT = 720;

/** Khung cuộn của lưới và các hàng cần vẽ. */
export function useSheetGridViewport(rowCount: number) {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = React.useState(0);
  const [height, setHeight] = React.useState(FALLBACK_HEIGHT);

  React.useEffect(() => {
    const el = scrollRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() =>
      setHeight(el.clientHeight || FALLBACK_HEIGHT),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return {
    scrollRef,
    window: sheetWindow(scrollTop, height, SHEET_ROW_HEIGHT, rowCount),
    onScroll: (event: React.UIEvent<HTMLDivElement>) =>
      setScrollTop(event.currentTarget.scrollTop),
  };
}
