import { describe, expect, it } from "vitest";
import {
  formatV2ShortcutLabel,
  V2_TAB_SHORTCUTS,
} from "../constants/v2TabShortcuts";
import { matchV2TabShortcut } from "./matchV2TabShortcut";

type Overrides = Partial<Parameters<typeof matchV2TabShortcut>[0]>;

function ev(overrides: Overrides = {}) {
  return {
    code: "KeyT",
    altKey: true,
    shiftKey: false,
    ctrlKey: false,
    metaKey: false,
    repeat: false,
    target: null,
    ...overrides,
  };
}

describe("matchV2TabShortcut", () => {
  it("Alt+T trả về openTabs", () => {
    expect(matchV2TabShortcut(ev())).toBe("openTabs");
  });

  it("Alt+Shift+T trả về toggleTabBar", () => {
    expect(matchV2TabShortcut(ev({ shiftKey: true }))).toBe("toggleTabBar");
  });

  it("không khớp khi thiếu Alt hoặc sai phím", () => {
    expect(matchV2TabShortcut(ev({ altKey: false }))).toBeNull();
    expect(matchV2TabShortcut(ev({ code: "KeyB" }))).toBeNull();
  });

  it("bỏ qua khi giữ Ctrl hoặc Cmd", () => {
    expect(matchV2TabShortcut(ev({ ctrlKey: true }))).toBeNull();
    expect(matchV2TabShortcut(ev({ metaKey: true }))).toBeNull();
  });

  it("bỏ qua phím tự lặp", () => {
    expect(matchV2TabShortcut(ev({ repeat: true }))).toBeNull();
  });

  it("bỏ qua khi đang gõ trong input, textarea, select và contenteditable", () => {
    for (const tag of ["INPUT", "TEXTAREA", "SELECT"]) {
      const target = {
        tagName: tag,
        isContentEditable: false,
      } as unknown as HTMLElement;
      expect(matchV2TabShortcut(ev({ target }))).toBeNull();
    }
    const editable = {
      tagName: "DIV",
      isContentEditable: true,
    } as unknown as HTMLElement;
    expect(matchV2TabShortcut(ev({ target: editable }))).toBeNull();
  });

  it("vẫn bắt phím khi focus ở phần tử thường", () => {
    const div = {
      tagName: "DIV",
      isContentEditable: false,
    } as unknown as HTMLElement;
    expect(matchV2TabShortcut(ev({ target: div }))).toBe("openTabs");
  });
});

describe("formatV2ShortcutLabel", () => {
  it("Mac dùng ký hiệu ⌥ và ⇧", () => {
    expect(formatV2ShortcutLabel(V2_TAB_SHORTCUTS.openTabs, true)).toEqual([
      "⌥",
      "T",
    ]);
    expect(formatV2ShortcutLabel(V2_TAB_SHORTCUTS.toggleTabBar, true)).toEqual([
      "⌥",
      "⇧",
      "T",
    ]);
  });

  it("nền khác dùng chữ Alt và Shift", () => {
    expect(formatV2ShortcutLabel(V2_TAB_SHORTCUTS.openTabs, false)).toEqual([
      "Alt",
      "T",
    ]);
    expect(formatV2ShortcutLabel(V2_TAB_SHORTCUTS.toggleTabBar, false)).toEqual(
      ["Alt", "Shift", "T"],
    );
  });
});
