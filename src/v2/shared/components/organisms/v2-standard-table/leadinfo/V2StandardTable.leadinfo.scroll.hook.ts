import { useEffect, type RefObject } from "react";

export interface V2LeadInfoColumn {
  key: string;
  size: number;
}

/**
 * Cuộn ngang tới đâu thì hiện khối: mép phải của cột đã chọn nằm trái nhất. Mọi cột đã chọn đều đang ẩn thì hiện
 * ngay khi bắt đầu cuộn. Không chọn gì thì không bao giờ hiện.
 */
export const getLeadInfoThreshold = (
  columns: V2LeadInfoColumn[],
  selectedKeys: string[],
): number => {
  if (selectedKeys.length === 0) return Infinity;
  let right = 0;
  for (const { key, size } of columns) {
    right += size;
    if (selectedKeys.includes(key)) return right;
  }
  return 1;
};

/** Gắn `data-lead-visible` lên khung cuộn; CSS lo ẩn hiện nên cuộn không làm vẽ lại dòng. */
export const useV2LeadInfoScroll = (
  scrollRef: RefObject<HTMLElement>,
  threshold: number,
) => {
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || threshold === Infinity) return;
    const update = () => {
      el.dataset.leadVisible = String(el.scrollLeft >= threshold);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      el.removeEventListener("scroll", update);
      delete el.dataset.leadVisible;
    };
  }, [scrollRef, threshold]);
};
