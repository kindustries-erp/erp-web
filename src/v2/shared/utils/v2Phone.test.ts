import { describe, expect, it } from "vitest";

import {
  formatV2Phone,
  isV2PhoneComplete,
  toV2PhoneLocal,
  toV2ZaloPhone,
} from "./v2Phone";

describe("v2Phone", () => {
  it.each([
    ["0912345678", "912345678"],
    ["912345678", "912345678"],
    ["+84 912 345 678", "912345678"],
    ["84912345678", "912345678"],
    ["0912", "912"],
    ["9123456789999", "912345678"],
    ["abc", ""],
  ])("toV2PhoneLocal(%s) = %s", (raw, expected) => {
    expect(toV2PhoneLocal(raw)).toBe(expected);
  });

  it("toV2ZaloPhone chỉ trả khi đủ 9 số", () => {
    expect(toV2ZaloPhone("912345678")).toBe("84912345678");
    expect(toV2ZaloPhone("9123")).toBeNull();
    expect(isV2PhoneComplete("912345678")).toBe(true);
  });

  it("formatV2Phone hiển thị +84 xxx xxx xxx, giữ nguyên chuỗi lạ", () => {
    expect(formatV2Phone("84912345678")).toBe("+84 912 345 678");
    expect(formatV2Phone("0909")).toBe("0909");
    expect(formatV2Phone(null)).toBe("");
  });
});
