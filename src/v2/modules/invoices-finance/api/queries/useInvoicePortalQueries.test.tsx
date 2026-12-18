import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
  getPortalConfig: vi.fn(),
  getCaptcha: vi.fn(),
}));
vi.mock("../einvoiceSyncFinanceApi", () => ({ einvoiceSyncFinanceApi: api }));

import {
  useInvoicePortalCaptchaQuery,
  useInvoicePortalConfigQuery,
} from "./useInvoicePortalQueries";

function wrapper() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
}

describe("useInvoicePortalQueries", () => {
  beforeEach(() => {
    api.getPortalConfig.mockReset();
    api.getCaptcha.mockReset();
  });

  it("lấy trạng thái cấu hình Cổng Thuế", async () => {
    api.getPortalConfig.mockResolvedValue({ hasToken: true });
    const { result } = renderHook(() => useInvoicePortalConfigQuery(), {
      wrapper: wrapper(),
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual({ hasToken: true });
  });

  it("không gọi API khi chưa bật", () => {
    renderHook(() => useInvoicePortalConfigQuery(false), {
      wrapper: wrapper(),
    });
    renderHook(() => useInvoicePortalCaptchaQuery(false), {
      wrapper: wrapper(),
    });
    expect(api.getPortalConfig).not.toHaveBeenCalled();
    expect(api.getCaptcha).not.toHaveBeenCalled();
  });

  it("lấy captcha khi drawer mở", async () => {
    api.getCaptcha.mockResolvedValue({ key: "k", content: "<svg/>" });
    const { result } = renderHook(() => useInvoicePortalCaptchaQuery(true), {
      wrapper: wrapper(),
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(api.getCaptcha).toHaveBeenCalledTimes(1);
  });
});
