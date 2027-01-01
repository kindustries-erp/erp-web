/**
 * Phím Esc chỉ thuộc về lớp nổi trên cùng.
 *
 * Lớp nhận Esc (hộp thoại, popover, menu) đánh dấu sự kiện; drawer bên dưới nghe ở window,
 * thấy dấu thì bỏ qua. Không dùng `defaultPrevented` vì drawer desktop tự đặt cờ đó cho mọi lần
 * bấm Esc, và không dùng `stopPropagation` vì ô nhập bên trong còn cần nhận phím.
 */
const claimedEvents = new WeakSet<Event>();

export const claimEscape = (event: Event): void => {
  claimedEvents.add(event);
};

export const isEscapeClaimed = (event: Event): boolean =>
  claimedEvents.has(event);

/** Bọc `onEscapeKeyDown` của Radix: đánh dấu trước, rồi mới gọi handler của nơi dùng. */
export const withEscapeClaim =
  (handler?: (event: KeyboardEvent) => void) =>
  (event: KeyboardEvent): void => {
    claimEscape(event);
    handler?.(event);
  };
