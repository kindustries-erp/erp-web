import { describe, expect, it, vi } from "vitest";
import { claimEscape, isEscapeClaimed, withEscapeClaim } from "./escapeLayer";

const escape = () => new KeyboardEvent("keydown", { key: "Escape" });

describe("escapeLayer", () => {
  it("chỉ nhận ra đúng sự kiện đã đánh dấu", () => {
    const first = escape();
    claimEscape(first);
    expect(isEscapeClaimed(first)).toBe(true);
    expect(isEscapeClaimed(escape())).toBe(false);
  });

  it("withEscapeClaim đánh dấu trước khi gọi handler, và chạy được khi không có handler", () => {
    const event = escape();
    const handler = vi.fn((e: Event) => expect(isEscapeClaimed(e)).toBe(true));
    withEscapeClaim(handler)(event);
    expect(handler).toHaveBeenCalledWith(event);

    const other = escape();
    withEscapeClaim()(other);
    expect(isEscapeClaimed(other)).toBe(true);
  });
});
