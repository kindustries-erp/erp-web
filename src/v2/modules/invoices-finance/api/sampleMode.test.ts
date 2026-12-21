import { afterEach, describe, expect, it, vi } from "vitest";

import { isInvoiceSampleMode } from "./sampleMode";

describe("isInvoiceSampleMode", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("bật khi chạy test", () => {
    expect(isInvoiceSampleMode()).toBe(true);
  });

  it("tắt ở bản production có API URL rỗng (gọi API cùng địa chỉ)", () => {
    vi.stubEnv("MODE", "production");
    vi.stubEnv("VITE_API_BASE_URL", "");
    vi.stubEnv("VITE_API_PORT", "");
    expect(isInvoiceSampleMode()).toBe(false);
  });

  it("tắt khi có API URL", () => {
    vi.stubEnv("MODE", "development");
    vi.stubEnv("VITE_API_BASE_URL", "http://localhost:10002");
    expect(isInvoiceSampleMode()).toBe(false);
  });

  it("bật trong Storybook", () => {
    vi.stubEnv("MODE", "production");
    vi.stubEnv("VITE_STORYBOOK", "true");
    expect(isInvoiceSampleMode()).toBe(true);
  });
});
