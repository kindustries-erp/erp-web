import * as React from "react";

const MAX_SCALE = 1.15;

/** Thu phóng sơ đồ cho vừa bề ngang khung; không phóng quá 115% để chữ không thô. */
export function useProcessGuideBoard(width: number) {
  const frameRef = React.useRef<HTMLDivElement>(null);
  const [scale, setScale] = React.useState(1);

  React.useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame || typeof ResizeObserver === "undefined") return;
    const fit = () => {
      if (frame.clientWidth > 0)
        setScale(Math.min(MAX_SCALE, frame.clientWidth / width));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [width]);

  return { frameRef, scale };
}
