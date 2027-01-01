import * as React from "react";
import { hideOthers } from "aria-hidden";
import { inertOthers } from "@/v2/shared/utils/inertOthers";

/** Vùng vẫn dùng được khi hộp thoại khóa nền, ví dụ thông báo nổi. */
const KEEP_ACTIVE_SELECTOR = "[data-v2-keep-active]";

/** Portal gắn vào body theo thứ tự mở: phần đứng sau hộp thoại là lớp mở đè lên nó. */
function getLayersAbove(content: HTMLElement): Element[] {
  let root: Element = content;
  while (root.parentElement && root.parentElement !== document.body) {
    root = root.parentElement;
  }
  const layers: Element[] = [];
  for (let el = root.nextElementSibling; el; el = el.nextElementSibling) {
    layers.push(el);
  }
  return layers;
}

interface UseV2ModalIsolationOptions {
  active: boolean;
  content: HTMLElement | null;
  backdropRef: React.RefObject<HTMLElement | null>;
}

/**
 * Khóa phần nền sau hộp thoại (không focus, không bấm, trình đọc màn hình bỏ qua).
 * Làm ngoài Radix để bật/tắt được mà không dựng lại nội dung: đổi prop `modal` của Radix Dialog
 * là đổi component bên trong, mọi state cục bộ trong thân hộp thoại sẽ mất.
 */
export function useV2ModalIsolation({
  active,
  content,
  backdropRef,
}: UseV2ModalIsolationOptions) {
  React.useEffect(() => {
    if (!active || !content) return;
    const keep: Element[] = [
      content,
      ...getLayersAbove(content),
      ...document.querySelectorAll(KEEP_ACTIVE_SELECTOR),
    ];
    if (backdropRef.current) keep.push(backdropRef.current);
    const undoInert = inertOthers(keep);
    const undoHidden = hideOthers(keep);
    return () => {
      undoInert();
      undoHidden();
    };
  }, [active, content, backdropRef]);
}
