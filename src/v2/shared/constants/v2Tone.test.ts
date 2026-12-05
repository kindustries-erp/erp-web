import { describe, expect, it } from "vitest";
import {
  V2_TONE_FILL_CLASS,
  V2_TONE_SOFT_CLASS,
  V2_TONE_SOLID_CLASS,
  V2_TONE_TEXT_CLASS,
  V2Tone,
} from "./v2Tone";

const maps = {
  soft: V2_TONE_SOFT_CLASS,
  solid: V2_TONE_SOLID_CLASS,
  fill: V2_TONE_FILL_CLASS,
  text: V2_TONE_TEXT_CLASS,
};

describe("v2Tone", () => {
  it.each(Object.entries(maps))("%s: đủ mọi tone", (_name, map) => {
    expect(Object.keys(map).sort()).toEqual(Object.values(V2Tone).sort());
  });

  it.each(Object.entries(maps))(
    "%s: chỉ dùng token theme, không màu raw, không /opacity trên biến",
    (_name, map) => {
      for (const cls of Object.values(map)) {
        expect(cls).not.toMatch(/(emerald|amber|rose|green|red|teal|blue)-\d/);
        // Tailwind 3.4 không sinh `bg-primary/10` cho màu var(--x).
        expect(cls).not.toMatch(
          /\b(bg|text|border)-(primary|approve-fg|warn-fg|destructive)\/\d/,
        );
      }
    },
  );

  it("mỗi tone trỏ đúng token", () => {
    expect(V2_TONE_SOFT_CLASS[V2Tone.SUCCESS]).toContain("var(--approve-fg)");
    expect(V2_TONE_SOFT_CLASS[V2Tone.WARNING]).toContain("var(--warn-fg)");
    expect(V2_TONE_SOFT_CLASS[V2Tone.DANGER]).toContain("var(--destructive)");
    expect(V2_TONE_SOLID_CLASS[V2Tone.PRIMARY]).toBe(
      "bg-primary text-primary-foreground",
    );
  });
});
