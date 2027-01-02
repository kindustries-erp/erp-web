import { describe, expect, it } from "vitest";
import { SpreadsheetShortcut } from "../../../model";
import {
  PASSTHROUGH_SHORTCUTS,
  resolveSpreadsheetShortcut,
  type SpreadsheetKeyInput,
} from "./spreadsheetKeymap.helper";

const k = (
  key: string,
  mods: Partial<Omit<SpreadsheetKeyInput, "key">> = {},
): SpreadsheetKeyInput => ({
  key,
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
  altKey: false,
  ...mods,
});

describe("resolveSpreadsheetShortcut", () => {
  it("maps Ctrl/Cmd letters (case-insensitive)", () => {
    expect(resolveSpreadsheetShortcut(k("s", { ctrlKey: true }))).toBe(
      SpreadsheetShortcut.SAVE,
    );
    expect(resolveSpreadsheetShortcut(k("B", { metaKey: true }))).toBe(
      SpreadsheetShortcut.BOLD,
    );
    expect(resolveSpreadsheetShortcut(k("h", { ctrlKey: true }))).toBe(
      SpreadsheetShortcut.REPLACE,
    );
  });

  it("Ctrl+PageUp/PageDown đổi sheet, có Shift hay không; PageDown trơn thì không", () => {
    const { PREV_SHEET, NEXT_SHEET } = SpreadsheetShortcut;
    const press = (key: string, shiftKey: boolean) =>
      resolveSpreadsheetShortcut(k(key, { ctrlKey: true, shiftKey }));
    expect(press("PageUp", true)).toBe(PREV_SHEET);
    expect(press("PageDown", true)).toBe(NEXT_SHEET);
    expect(press("PageDown", false)).toBe(NEXT_SHEET);
    expect(resolveSpreadsheetShortcut(k("PageDown"))).toBeNull();
  });

  it("Alt+mũi tên lên, xuống đổi sheet; kèm Ctrl, Shift hoặc mũi tên ngang thì không", () => {
    const press = (key: string, mods = {}) =>
      resolveSpreadsheetShortcut(k(key, { altKey: true, ...mods }));
    expect(press("ArrowUp")).toBe(SpreadsheetShortcut.PREV_SHEET);
    expect(press("ArrowDown")).toBe(SpreadsheetShortcut.NEXT_SHEET);
    expect(press("ArrowDown", { shiftKey: true })).toBeNull();
    expect(press("ArrowDown", { ctrlKey: true })).toBeNull();
    expect(press("ArrowLeft")).toBeNull();
  });

  it("Ctrl+5 toggles strike, by key or by code", () => {
    expect(resolveSpreadsheetShortcut(k("5", { ctrlKey: true }))).toBe(
      SpreadsheetShortcut.STRIKE,
    );
    expect(
      resolveSpreadsheetShortcut(k("(", { ctrlKey: true, code: "Digit5" })),
    ).toBe(SpreadsheetShortcut.STRIKE);
  });

  it("Ctrl+Shift+1/3/4/5 read the physical digit (key is !, #, $, %)", () => {
    const shift = (key: string, code: string) =>
      resolveSpreadsheetShortcut(
        k(key, { ctrlKey: true, shiftKey: true, code }),
      );
    expect(shift("!", "Digit1")).toBe(SpreadsheetShortcut.FORMAT_NUMBER);
    expect(shift("#", "Digit3")).toBe(SpreadsheetShortcut.FORMAT_DATE);
    expect(shift("$", "Digit4")).toBe(SpreadsheetShortcut.FORMAT_CURRENCY);
    expect(shift("%", "Digit5")).toBe(SpreadsheetShortcut.FORMAT_PERCENT);
    expect(shift("@", "Digit2")).toBeNull();
  });

  it("Ctrl+Shift+V pastes values and lets the browser fire the paste event", () => {
    const sc = resolveSpreadsheetShortcut(
      k("V", { ctrlKey: true, shiftKey: true, code: "KeyV" }),
    );
    expect(sc).toBe(SpreadsheetShortcut.PASTE_VALUES);
    expect(PASSTHROUGH_SHORTCUTS.has(sc!)).toBe(true);
  });

  it("Ctrl+C / Ctrl+X là passthrough để trình duyệt phát copy/cut", () => {
    const copy = resolveSpreadsheetShortcut(k("c", { ctrlKey: true }));
    const cut = resolveSpreadsheetShortcut(k("x", { ctrlKey: true }));
    expect(copy).toBe(SpreadsheetShortcut.COPY);
    expect(cut).toBe(SpreadsheetShortcut.CUT);
    expect(PASSTHROUGH_SHORTCUTS.has(copy!)).toBe(true);
    expect(PASSTHROUGH_SHORTCUTS.has(cut!)).toBe(true);
  });

  it("maps Alt+=, Ctrl+Shift+L, Ctrl+;, Ctrl+Space, Shift+Space", () => {
    expect(resolveSpreadsheetShortcut(k("=", { altKey: true }))).toBe(
      SpreadsheetShortcut.AUTO_SUM,
    );
    expect(
      resolveSpreadsheetShortcut(k("L", { ctrlKey: true, shiftKey: true })),
    ).toBe(SpreadsheetShortcut.TOGGLE_FILTER);
    expect(resolveSpreadsheetShortcut(k(";", { ctrlKey: true }))).toBe(
      SpreadsheetShortcut.INSERT_TODAY,
    );
    expect(resolveSpreadsheetShortcut(k(" ", { ctrlKey: true }))).toBe(
      SpreadsheetShortcut.SELECT_COLUMN,
    );
    expect(resolveSpreadsheetShortcut(k(" ", { shiftKey: true }))).toBe(
      SpreadsheetShortcut.SELECT_ROW,
    );
  });

  it("returns null for plain typing, arrows and Ctrl+V (native paste)", () => {
    expect(resolveSpreadsheetShortcut(k("a"))).toBeNull();
    expect(resolveSpreadsheetShortcut(k("ArrowDown"))).toBeNull();
    expect(resolveSpreadsheetShortcut(k("v", { ctrlKey: true }))).toBeNull();
    expect(resolveSpreadsheetShortcut(k("x", { altKey: true }))).toBeNull();
  });
  it("Ctrl+9/0 ẩn dòng/cột, Ctrl+Shift+9/0 hiện lại (theo code hoặc key)", () => {
    expect(
      resolveSpreadsheetShortcut(k("9", { ctrlKey: true, code: "Digit9" })),
    ).toBe(SpreadsheetShortcut.HIDE_ROWS);
    expect(resolveSpreadsheetShortcut(k("0", { ctrlKey: true }))).toBe(
      SpreadsheetShortcut.HIDE_COLS,
    );
    expect(
      resolveSpreadsheetShortcut(
        k("(", { ctrlKey: true, shiftKey: true, code: "Digit9" }),
      ),
    ).toBe(SpreadsheetShortcut.UNHIDE_ROWS);
    expect(
      resolveSpreadsheetShortcut(k(")", { ctrlKey: true, shiftKey: true })),
    ).toBe(SpreadsheetShortcut.UNHIDE_COLS);
    expect(resolveSpreadsheetShortcut(k("5", { ctrlKey: true }))).toBe(
      SpreadsheetShortcut.STRIKE,
    );
  });

  it("Shift+F2 mở ghi chú", () => {
    expect(
      resolveSpreadsheetShortcut({
        key: "F2",
        ctrlKey: false,
        metaKey: false,
        shiftKey: true,
        altKey: false,
      }),
    ).toBe(SpreadsheetShortcut.EDIT_NOTE);
  });

  it("Ctrl+- maps to DELETE_SELECTION", () => {
    expect(resolveSpreadsheetShortcut(k("-", { ctrlKey: true }))).toBe(
      SpreadsheetShortcut.DELETE_SELECTION,
    );
    expect(
      resolveSpreadsheetShortcut(k("-", { metaKey: true, code: "Minus" })),
    ).toBe(SpreadsheetShortcut.DELETE_SELECTION);
  });

  it("Ctrl+Shift++ maps to INSERT_SELECTION", () => {
    expect(
      resolveSpreadsheetShortcut(
        k("+", { ctrlKey: true, shiftKey: true, code: "Equal" }),
      ),
    ).toBe(SpreadsheetShortcut.INSERT_SELECTION);
    expect(
      resolveSpreadsheetShortcut(
        k("=", { metaKey: true, shiftKey: true, code: "Equal" }),
      ),
    ).toBe(SpreadsheetShortcut.INSERT_SELECTION);
  });
});
