import * as React from "react";

const OVERLAYS =
  '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]';
const CONTROLS = 'button, a[href], [role="tab"]';
/** Nút tự dùng mũi tên để mở danh sách. */
const LIST_TRIGGERS =
  '[role="combobox"], [aria-haspopup="menu"], [aria-haspopup="listbox"], [aria-expanded="true"]';
/** Phím của chính nút đang đứng hoặc của cả trang. */
const BUTTON_KEYS = new Set(["Enter", " "]);
const PAGE_KEYS = new Set([
  "Tab",
  "Escape",
  "Shift",
  "Control",
  "Alt",
  "Meta",
  "F5",
]);

function isShown(el: Element): boolean {
  if (getComputedStyle(el).visibility === "hidden") return false;
  for (let node: Element | null = el; node; node = node.parentElement) {
    if (getComputedStyle(node).display === "none") return false;
  }
  return true;
}

/**
 * Lưới được nhận con trỏ: lưới đang hiện, không có hộp thoại hay danh sách nào mở,
 * và con trỏ đang ở trang hoặc ở một nút, không phải ô đang gõ.
 */
export function canTakeGridFocus(grid: HTMLElement): boolean {
  const el = document.activeElement;
  const free =
    !el ||
    el === document.body ||
    el === grid ||
    (el.matches(CONTROLS) && !el.matches(LIST_TRIGGERS));
  return (
    free &&
    isShown(grid) &&
    !Array.from(document.querySelectorAll(OVERLAYS)).some(isShown)
  );
}

interface Params {
  gridRef: React.RefObject<HTMLDivElement | null>;
  onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => void;
  /** Đang sửa ô thì phím là của ô nhập. */
  disabled?: boolean;
}

/**
 * Phím bấm khi con trỏ ở ngoài lưới (vừa mở trang, vừa bấm nút) vẫn tới lưới:
 * đưa con trỏ về lưới rồi xử lý như bấm ngay trong lưới.
 */
export function useGridKeyFallback({ gridRef, onKeyDown, disabled }: Params) {
  const latest = React.useRef({ onKeyDown, disabled });
  React.useLayoutEffect(() => {
    latest.current = { onKeyDown, disabled };
  });
  React.useEffect(() => {
    const listen = (event: KeyboardEvent) => {
      const grid = gridRef.current;
      if (!grid || latest.current.disabled) return;
      if (event.defaultPrevented || event.isComposing) return;
      if (document.activeElement === grid || PAGE_KEYS.has(event.key)) return;
      const onControl = document.activeElement?.matches(CONTROLS);
      if (onControl && BUTTON_KEYS.has(event.key)) return;
      if (!canTakeGridFocus(grid)) return;
      grid.focus({ preventScroll: true });
      latest.current.onKeyDown({
        key: event.key,
        code: event.code,
        ctrlKey: event.ctrlKey,
        metaKey: event.metaKey,
        shiftKey: event.shiftKey,
        altKey: event.altKey,
        target: grid,
        currentTarget: grid,
        nativeEvent: event,
        preventDefault: () => event.preventDefault(),
        stopPropagation: () => event.stopPropagation(),
      } as unknown as React.KeyboardEvent<HTMLDivElement>);
    };
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, [gridRef]);
}
