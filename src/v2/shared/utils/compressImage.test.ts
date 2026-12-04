import { describe, expect, it } from "vitest";
import { compressImage, fitWithin } from "./compressImage";

describe("fitWithin", () => {
  it("giữ tỉ lệ, cạnh dài không quá max", () => {
    expect(fitWithin(4000, 3000, 1920)).toEqual({ width: 1920, height: 1440 });
    expect(fitWithin(1000, 3000, 1920)).toEqual({ width: 640, height: 1920 });
  });

  it("ảnh nhỏ giữ nguyên kích thước", () => {
    expect(fitWithin(800, 600, 1920)).toEqual({ width: 800, height: 600 });
  });
});

describe("compressImage", () => {
  it("không phải ảnh thì trả file gốc", async () => {
    const file = new File(["x"], "a.pdf", { type: "application/pdf" });
    expect(await compressImage(file)).toBe(file);
  });

  it("trình duyệt không giải mã được thì trả file gốc", async () => {
    const file = new File(["x"], "a.jpg", { type: "image/jpeg" });
    expect(await compressImage(file)).toBe(file);
  });
});
