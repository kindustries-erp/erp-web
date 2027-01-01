import * as React from "react";
import { createPortal } from "react-dom";
import { placeSheetCard } from "../../../domain/rules/sheetCard.rule";

const SETTLE_MS = 300;
const PANELS = "[data-v2-combobox-panel], [data-v2-date-panel]";

export interface SheetGridRowCardProps {
  /** Id của ô đang đứng. */
  cellId: string;
  gridRef: React.RefObject<HTMLDivElement | null>;
  children: React.ReactNode;
}

/** Thẻ tóm tắt hàng nổi cạnh ô đang đứng. Không nhận chuột nên bấm xuyên qua được; tự dời khi cuộn hoặc mở danh sách. */
export const SheetGridRowCard: React.FC<SheetGridRowCardProps> = ({
  cellId,
  gridRef,
  children,
}) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const place = React.useCallback(() => {
    const card = ref.current;
    const cell = document.getElementById(cellId);
    if (!card) return;
    const spot =
      cell && gridRef.current
        ? placeSheetCard({
            cell: cell.getBoundingClientRect(),
            panel:
              document.querySelector(PANELS)?.getBoundingClientRect() ?? null,
            grid: gridRef.current.getBoundingClientRect(),
            viewport: { width: window.innerWidth, height: window.innerHeight },
            height: card.offsetHeight,
          })
        : null;
    // Ghi thẳng vào style: cuộn nhanh không phải vẽ lại cả lưới.
    card.style.visibility = spot ? "visible" : "hidden";
    if (spot) {
      card.style.left = `${spot.left}px`;
      card.style.top = `${spot.top}px`;
      card.style.width = `${spot.width}px`;
    }
  }, [cellId, gridRef]);

  React.useLayoutEffect(place);
  React.useEffect(() => {
    // Danh sách, lịch được vẽ vào cuối trang sau khi ô mở.
    // Chỗ đứng của chúng chỉ chốt sau vài khung hình.
    let frame = 0;
    const opened = new MutationObserver(() => {
      const until = performance.now() + SETTLE_MS;
      const follow = () => {
        place();
        if (performance.now() < until) frame = requestAnimationFrame(follow);
      };
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(follow);
    });
    opened.observe(document.body, { childList: true });
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      opened.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [place]);

  return createPortal(
    <div
      ref={ref}
      aria-hidden
      data-sheet-row-card=""
      className="pointer-events-none invisible fixed z-30 w-[620px] max-w-[calc(100vw-16px)] rounded-xl border border-primary bg-[var(--surface)] px-3.5 py-2.5 text-foreground shadow-lg"
    >
      {children}
    </div>,
    document.body,
  );
};
SheetGridRowCard.displayName = "SheetGridRowCard";
