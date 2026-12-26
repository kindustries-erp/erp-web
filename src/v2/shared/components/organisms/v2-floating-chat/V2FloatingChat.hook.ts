import * as React from "react";

/** Cuộn vùng tin nhắn xuống cuối mỗi khi mở khung chat hoặc `scrollKey` đổi. */
export function useChatAutoScroll(
  open: boolean,
  scrollKey: string | number | undefined,
) {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const node = ref.current;
    if (open && node) node.scrollTop = node.scrollHeight;
  }, [open, scrollKey]);
  return ref;
}

/** Thuộc tính đánh dấu panel của khung chat, để phân biệt với drawer và modal mở phía trên. */
export const FLOATING_CHAT_PANEL_ATTR = "data-v2-floating-chat-panel";

/** Có drawer hoặc modal đang mở phía trên khung chat: phím Escape thuộc về lớp đó. */
const hasDialogOnTop = () =>
  Array.from(
    document.querySelectorAll('[role="dialog"], [role="alertdialog"]'),
  ).some((node) => !node.hasAttribute(FLOATING_CHAT_PANEL_ATTR));

/** Đóng khung chat bằng phím Escape khi đang mở và không có drawer, modal nào mở phía trên. */
export function useCloseOnEscape(open: boolean, onClose: () => void) {
  React.useEffect(() => {
    if (!open) return undefined;
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !hasDialogOnTop()) onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);
}
