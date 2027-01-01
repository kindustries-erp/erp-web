/** Phím tắt máy tính fx-570ES. `code` theo KeyboardEvent.code để chạy đúng trên mọi bố cục bàn phím. */
export const V2_FX570_SHORTCUTS = {
  toggle: { code: "KeyC", alt: true, shift: false },
  openNew: { code: "KeyC", alt: true, shift: true },
} as const;

export type V2Fx570ShortcutAction = keyof typeof V2_FX570_SHORTCUTS;
