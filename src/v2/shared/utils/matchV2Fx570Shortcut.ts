import {
  V2_FX570_SHORTCUTS,
  type V2Fx570ShortcutAction,
} from "../constants/v2Fx570Shortcuts";

type KeyEventLike = Pick<
  KeyboardEvent,
  "code" | "altKey" | "shiftKey" | "ctrlKey" | "metaKey"
>;

/** Khớp phím tắt máy tính, kể cả khi đang gõ trong ô nhập. AltGr (Ctrl+Alt) không tính. */
export function matchV2Fx570Shortcut(
  event: KeyEventLike,
): V2Fx570ShortcutAction | null {
  if (event.ctrlKey || event.metaKey) return null;
  const actions = Object.keys(V2_FX570_SHORTCUTS) as V2Fx570ShortcutAction[];
  return (
    actions.find((action) => {
      const def = V2_FX570_SHORTCUTS[action];
      return (
        event.code === def.code &&
        event.altKey === def.alt &&
        event.shiftKey === def.shift
      );
    }) ?? null
  );
}
