/** Sự kiện gửi tới nhóm có `data-section-key` để nhóm tự mở nếu đang thu gọn. */
export const V2_SECTION_REVEAL_EVENT = "v2-section-reveal";

/** Thuộc tính đánh dấu một nhóm là đích của thanh mục lục. */
export const V2_SECTION_KEY_ATTR = "data-section-key";

/** Bộ chọn CSS của nhóm `key` (key chỉ gồm chữ, số, gạch; vẫn thoát dấu nháy cho chắc). */
export const v2SectionSelector = (key: string) =>
  `[${V2_SECTION_KEY_ATTR}="${key.replace(/["\\]/g, "\\$&")}"]`;

/** Phần tử cuộn gần nhất chứa `el` (overflow-y auto/scroll); không có thì null (cuộn cả trang). */
export function findV2ScrollParent(el: Element | null): HTMLElement | null {
  let node = el?.parentElement ?? null;
  while (node) {
    const { overflowY } = getComputedStyle(node);
    if (overflowY === "auto" || overflowY === "scroll") return node;
    node = node.parentElement;
  }
  return null;
}

/**
 * Mở (nếu đang thu gọn) rồi cuộn tới nhóm `key` trong `scope`.
 * Trả về false khi không tìm thấy nhóm.
 */
export function revealV2Section(
  key: string,
  scope: ParentNode = document,
): boolean {
  const target = scope.querySelector<HTMLElement>(v2SectionSelector(key));
  if (!target) return false;
  target.dispatchEvent(new CustomEvent(V2_SECTION_REVEAL_EVENT));
  // Đợi nhóm mở ra một khung hình rồi mới cuộn để vị trí đúng.
  requestAnimationFrame(() =>
    target.scrollIntoView?.({ behavior: "smooth", block: "start" }),
  );
  return true;
}

/**
 * Số px vùng cuộn còn phải đi để đưa nhóm `target` lên mép trên (như `scrollIntoView` block start),
 * đã trừ phần không cuộn được nữa (chạm đầu hoặc đáy). `root` null là cuộn cả trang.
 */
export function v2SectionScrollDistance(
  target: Element,
  root: HTMLElement | null,
): number {
  const scroller = root ?? document.scrollingElement;
  if (!scroller) return 0;
  const top = root ? root.getBoundingClientRect().top : 0;
  const delta = target.getBoundingClientRect().top - top;
  const room =
    delta > 0
      ? scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop
      : scroller.scrollTop;
  return Math.max(0, Math.min(Math.abs(delta), room));
}

/**
 * Chọn mục đang xem: nhóm cuối cùng có mép trên đã qua vạch `line`
 * (mép dưới thanh mục lục). Chưa nhóm nào qua vạch thì lấy nhóm đầu.
 */
export function pickV2ActiveSection(
  tops: { key: string; top: number }[],
  line: number,
): string | null {
  if (!tops.length) return null;
  let active = tops[0].key;
  for (const { key, top } of tops) if (top <= line) active = key;
  return active;
}
