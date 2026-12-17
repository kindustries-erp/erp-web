import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import fallbackLogo from "@/data/image.png";
import { usePrintLogoUrl } from "./GarageCasePrintCompanyHeader";

/** Giả lập `Image`: src chứa "ok" thì tải được, còn lại lỗi. */
class FakeImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  set src(value: string) {
    setTimeout(() => (value.includes("ok") ? this.onload : this.onerror)?.());
  }
}

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>
    {children}
  </QueryClientProvider>
);

describe("usePrintLogoUrl", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("không có logo thì dùng logo dự phòng", () => {
    const { result } = renderHook(() => usePrintLogoUrl(undefined), {
      wrapper,
    });
    expect(result.current).toBe(fallbackLogo);
  });

  it("đang tải thử hoặc tải lỗi thì vẫn là logo dự phòng", async () => {
    vi.stubGlobal("Image", FakeImage);
    const { result } = renderHook(() => usePrintLogoUrl("/files/missing.png"), {
      wrapper,
    });
    expect(result.current).toBe(fallbackLogo);
    await new Promise((r) => setTimeout(r, 10));
    expect(result.current).toBe(fallbackLogo);
  });

  it("tải thử thành công thì dùng logo hồ sơ công ty", async () => {
    vi.stubGlobal("Image", FakeImage);
    const { result } = renderHook(() => usePrintLogoUrl("/files/logo-ok.png"), {
      wrapper,
    });
    expect(result.current).toBe(fallbackLogo);
    await waitFor(() => expect(result.current).toBe("/files/logo-ok.png"));
  });
});
