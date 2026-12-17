import * as React from "react";

const isElementEllipsized = (el: HTMLElement): boolean =>
  el.scrollWidth > el.clientWidth;

/**
 * Tìm nội dung text đang bị cắt ellipsis (`scrollWidth > clientWidth`) trong phần tử đích.
 * Khi `ignoreNested = true`, bỏ qua phần tử thuộc `[data-ellipsis-tooltip="true"]`
 * (tránh trùng tooltip với `V2TableText` bên trong `V2TableDataCell`).
 */
export function findEllipsizedText(
  container: HTMLElement | null,
  ignoreNested = false,
): string | null {
  if (!container) return null;

  const candidates = Array.from(
    container.querySelectorAll<HTMLElement>(".truncate"),
  );
  const overflowTexts: string[] = [];

  for (const el of candidates) {
    if (ignoreNested && el.closest('[data-ellipsis-tooltip="true"]')) {
      continue;
    }
    if (isElementEllipsized(el)) {
      const txt = el.textContent?.trim();
      if (txt && !overflowTexts.includes(txt)) {
        overflowTexts.push(txt);
      }
    }
  }

  if (overflowTexts.length > 0) {
    return overflowTexts.join(" · ");
  }

  if (
    ignoreNested &&
    container.querySelector('[data-ellipsis-tooltip="true"]')
  ) {
    return null;
  }

  if (isElementEllipsized(container)) {
    return container.textContent?.trim() || null;
  }

  return null;
}

/** Hook kiểm tra ellipsis khi Radix Tooltip chuẩn bị mở để chỉ bật `AppTooltip` lúc nội dung bị cắt. */
export function useEllipsisTooltip<
  T extends HTMLElement = HTMLElement,
>(options?: { ignoreNested?: boolean }) {
  const ignoreNested = options?.ignoreNested ?? false;
  const targetRef = React.useRef<T | null>(null);
  const [open, setOpen] = React.useState(false);
  const [truncatedText, setTruncatedText] = React.useState<string | null>(null);

  const onOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        setOpen(false);
        return;
      }
      const text = findEllipsizedText(targetRef.current, ignoreNested);
      if (text) {
        setTruncatedText(text);
        setOpen(true);
      } else {
        setOpen(false);
      }
    },
    [ignoreNested],
  );

  return { targetRef, open, onOpenChange, truncatedText };
}
