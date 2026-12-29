import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, renderHook, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import fallbackLogo from "@/data/image.png";
import {
  GarageCasePrintCompanyHeader,
  usePrintLogoUrl,
} from "./GarageCasePrintCompanyHeader";

const logos = vi.hoisted(() => ({
  logo: null as string | null,
  documentLogo: null as string | null,
}));
vi.mock("@/v2/modules/company-profile-management", async (importOriginal) => ({
  ...(await importOriginal<
    typeof import("@/v2/modules/company-profile-management")
  >()),
  useV2CompanyProfile: () => ({
    data: {
      companyName: "Tên khác - Chi nhánh",
      address: "1 đường A",
      ...logos,
    },
  }),
}));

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

describe("GarageCasePrintCompanyHeader", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    Object.assign(logos, { logo: null, documentLogo: null });
  });

  it("có cả hai logo thì in logo chứng từ", async () => {
    vi.stubGlobal("Image", FakeImage);
    Object.assign(logos, {
      logo: "/files/web-ok",
      documentLogo: "/files/doc-ok",
    });
    const { container } = render(<GarageCasePrintCompanyHeader />, { wrapper });
    await waitFor(() =>
      expect(container.querySelector("img")?.getAttribute("src")).toMatch(
        /\/files\/doc-ok$/,
      ),
    );
  });

  it("in tên, hai chi nhánh và hotline cố định theo mẫu, không lấy từ hồ sơ", () => {
    render(<GarageCasePrintCompanyHeader />, { wrapper });
    expect(
      screen.getByText("CÔNG TY CỔ PHẨN GREENWAY AUTOMOTIVES"),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "CN1: 66 Phổ Quang, Phường Tân Sơn Hòa, TP. Hồ Chí Minh",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "CN2: 554 Lê Văn Lương, Phường Tân Hưng, TP. Hồ Chí Minh",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText("Hotline: 0853.64.65.66 & 0858.64.65.66"),
    ).toBeTruthy();
    expect(screen.queryByText(/Tên khác/)).toBeNull();
  });
});
