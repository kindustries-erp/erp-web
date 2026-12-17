/** Phím tắt điều khiển tab đang mở trên status bar. `code` dùng KeyboardEvent.code để chạy đúng trên mọi bố cục bàn phím (Option trên Mac đổi ký tự). */
export const V2_TAB_SHORTCUTS = {
  openTabs: { code: "KeyT", alt: true, shift: false },
  toggleTabBar: { code: "KeyT", alt: true, shift: true },
} as const;

export type V2TabShortcutAction = keyof typeof V2_TAB_SHORTCUTS;

export interface V2TabShortcutDef {
  code: string;
  alt: boolean;
  shift: boolean;
}

/** Nhãn phím để hiển thị: Mac dùng ký hiệu ⌥ ⇧, nền khác dùng chữ Alt Shift. */
export function formatV2ShortcutLabel(
  shortcut: V2TabShortcutDef,
  isMac: boolean,
): string[] {
  const letter = shortcut.code.replace(/^Key/, "");
  if (isMac) {
    return [
      ...(shortcut.alt ? ["⌥"] : []),
      ...(shortcut.shift ? ["⇧"] : []),
      letter,
    ];
  }
  return [
    ...(shortcut.alt ? ["Alt"] : []),
    ...(shortcut.shift ? ["Shift"] : []),
    letter,
  ];
}

/** Nhận diện Mac/iOS để hiển thị ký hiệu ⌥ ⇧ thay vì Alt Shift. */
export function isV2MacPlatform(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Mac|iPhone|iPad/i.test(
    navigator.platform || navigator.userAgent || "",
  );
}
