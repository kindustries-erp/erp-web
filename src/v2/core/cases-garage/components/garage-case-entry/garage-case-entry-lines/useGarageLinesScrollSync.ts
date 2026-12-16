import * as React from "react";

/** Đồng bộ cuộn ngang giữa bảng Hạng mục và bảng Tổng hợp bên dưới. */
export function useGarageLinesScrollSync() {
  const linesWrapRef = React.useRef<HTMLDivElement>(null);
  const summaryScrollRef = React.useRef<HTMLDivElement>(null);
  const syncing = React.useRef(false);
  const syncScroll = React.useCallback(
    (source: HTMLElement | null, target: HTMLElement | null) => {
      if (!source || !target || syncing.current) return;
      syncing.current = true;
      target.scrollLeft = source.scrollLeft;
      requestAnimationFrame(() => {
        syncing.current = false;
      });
    },
    [],
  );
  return {
    linesWrapRef,
    summaryScrollRef,
    onLinesScrollCapture: (e: React.UIEvent<HTMLDivElement>) =>
      syncScroll(e.target as HTMLElement, summaryScrollRef.current),
    onSummaryScroll: (e: React.UIEvent<HTMLDivElement>) =>
      syncScroll(
        e.currentTarget,
        linesWrapRef.current?.firstElementChild as HTMLElement | null,
      ),
  };
}
