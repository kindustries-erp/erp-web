import { describe, expect, it } from "vitest";
import { resolveApiBaseUrl } from "./resolveApiBaseUrl";

describe("resolveApiBaseUrl", () => {
  it("ưu tiên VITE_API_BASE_URL đầy đủ khi được cấu hình", () => {
    expect(
      resolveApiBaseUrl({
        VITE_API_BASE_URL: "https://api.example.com",
        VITE_API_PORT: "10001",
        VITE_HOST: "100.75.67.115",
      }),
    ).toBe("https://api.example.com");
  });

  it("ghép VITE_HOST + VITE_API_PORT khi không đặt VITE_API_BASE_URL", () => {
    expect(
      resolveApiBaseUrl({
        VITE_HOST: "100.75.67.115",
        VITE_API_PORT: "10001",
      }),
    ).toBe("http://100.75.67.115:10001");
  });

  it("hỗ trợ dạng :port trong VITE_API_BASE_URL", () => {
    expect(
      resolveApiBaseUrl({
        VITE_HOST: "100.75.67.115",
        VITE_API_BASE_URL: ":10001",
      }),
    ).toBe("http://100.75.67.115:10001");
  });

  it("giữ nguyên chuỗi rỗng cho production same-origin khi không có VITE_API_PORT", () => {
    expect(resolveApiBaseUrl({ VITE_API_BASE_URL: "" })).toBe("");
  });

  it("fallback về localhost:10000 khi không cấu hình", () => {
    expect(resolveApiBaseUrl({})).toBe("http://localhost:10000");
  });
});
