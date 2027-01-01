import { describe, expect, it } from "vitest";
import { matchV2Fx570Shortcut } from "./matchV2Fx570Shortcut";

const key = (over: Partial<KeyboardEvent>) => ({
  code: "KeyC",
  altKey: true,
  shiftKey: false,
  ctrlKey: false,
  metaKey: false,
  ...over,
});

describe("matchV2Fx570Shortcut", () => {
  it("matches Alt+C and Alt+Shift+C by physical key", () => {
    expect(matchV2Fx570Shortcut(key({}))).toBe("toggle");
    expect(matchV2Fx570Shortcut(key({ shiftKey: true }))).toBe("openNew");
  });

  it("ignores copy, AltGr and other keys", () => {
    expect(
      matchV2Fx570Shortcut(key({ altKey: false, ctrlKey: true })),
    ).toBeNull();
    expect(matchV2Fx570Shortcut(key({ ctrlKey: true }))).toBeNull();
    expect(matchV2Fx570Shortcut(key({ code: "KeyT" }))).toBeNull();
  });
});
