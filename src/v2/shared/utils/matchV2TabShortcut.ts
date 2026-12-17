import {
  V2_TAB_SHORTCUTS,
  type V2TabShortcutAction,
} from "../constants/v2TabShortcuts";

type KeyEventLike = Pick<
  KeyboardEvent,
  "code" | "altKey" | "shiftKey" | "ctrlKey" | "metaKey" | "repeat" | "target"
>;

const TEXT_ENTRY_TAGS = new Set(["INPUT", "TEXTAREA", "SELECT"]);

/** Ô nhập liệu thì không bắt phím tắt, để người dùng gõ bình thường. */
export function isV2TextEntryTarget(target: EventTarget | null): boolean {
  if (!target || typeof (target as HTMLElement).tagName !== "string") {
    return false;
  }
  const element = target as HTMLElement;
  if (TEXT_ENTRY_TAGS.has(element.tagName)) return true;
  return element.isContentEditable === true;
}

/**
 * Trả về hành động tab ứng với tổ hợp phím, hoặc null nếu không khớp.
 * Bỏ qua khi giữ Ctrl/Cmd, phím tự lặp, hoặc đang gõ trong ô nhập liệu.
 */
export function matchV2TabShortcut(
  event: KeyEventLike,
): V2TabShortcutAction | null {
  if (event.ctrlKey || event.metaKey || event.repeat) return null;
  if (isV2TextEntryTarget(event.target)) return null;

  const actions = Object.keys(V2_TAB_SHORTCUTS) as V2TabShortcutAction[];
  for (const action of actions) {
    const def = V2_TAB_SHORTCUTS[action];
    if (
      event.code === def.code &&
      event.altKey === def.alt &&
      event.shiftKey === def.shift
    ) {
      return action;
    }
  }
  return null;
}
