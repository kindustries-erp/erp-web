/** Hết cuộn ngần này (ms) thì coi như cuộn đã dừng (trình duyệt chưa có `scrollend`). */
export const V2_SECTION_LOCK_IDLE_MS = 120;
/** Chưa thấy cuộn sau ngần này (ms) thì nhóm đã nằm sẵn đúng chỗ, mở khóa. */
export const V2_SECTION_LOCK_START_MS = 300;
/** Mở khóa chậm nhất sau ngần này (ms), phòng cuộn không kết thúc. */
export const V2_SECTION_LOCK_MAX_MS = 1200;

export interface V2SectionLock {
  /**
   * Khóa mục đang xem vào `key` trong lúc cuộn mượt tới nhóm. `expectScroll`: vùng cuộn còn phải cuộn
   * tới nhóm, nên không mở khóa theo mốc chờ ban đầu (cuộn mượt có thể bắt đầu muộn khi trang bận vẽ).
   */
  lock: (key: string, expectScroll?: boolean) => void;
  /** Mục đang khóa, null khi không khóa. */
  current: () => string | null;
  /** Gọi ở mỗi sự kiện cuộn: đẩy lùi mốc "cuộn đã dừng". */
  onScroll: () => void;
  dispose: () => void;
}

/**
 * Khóa scroll-spy khi người dùng bấm một mục: trong lúc cuộn mượt, các sự kiện cuộn trung gian
 * không được đổi mục đang xem (tránh nhảy về mục cũ rồi mới sang mục mới).
 * Mở khóa khi cuộn dừng (`scrollend` hoặc không cuộn thêm), hết thời gian chờ,
 * hoặc người dùng tự cuộn (bánh xe, chạm, phím ngoài thanh mục lục).
 */
export function createV2SectionLock(
  target: HTMLElement | Window,
  nav: HTMLElement | null,
): V2SectionLock {
  let key: string | null = null;
  let idle: ReturnType<typeof setTimeout> | undefined;
  let max: ReturnType<typeof setTimeout> | undefined;

  const release = () => {
    key = null;
    clearTimeout(idle);
    clearTimeout(max);
  };
  const onUser = (e: Event) => {
    if (!key) return;
    if (e.type === "keydown" && nav?.contains(e.target as Node)) return;
    release();
  };
  const events = ["scrollend", "wheel", "touchstart", "keydown"] as const;
  const handlers = events.map(
    (type) => [type, type === "scrollend" ? release : onUser] as const,
  );
  handlers.forEach(([type, fn]) =>
    target.addEventListener(type, fn, { passive: true }),
  );

  return {
    lock(next, expectScroll = false) {
      release();
      key = next;
      if (!expectScroll) idle = setTimeout(release, V2_SECTION_LOCK_START_MS);
      max = setTimeout(release, V2_SECTION_LOCK_MAX_MS);
    },
    current: () => key,
    onScroll() {
      if (!key) return;
      clearTimeout(idle);
      idle = setTimeout(release, V2_SECTION_LOCK_IDLE_MS);
    },
    dispose() {
      release();
      handlers.forEach(([type, fn]) => target.removeEventListener(type, fn));
    },
  };
}
