import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
  getLookupInfo: vi.fn(),
  download: vi.fn(),
  upload: vi.fn(),
}));
const showToast = vi.hoisted(() => vi.fn());

vi.mock("../api/invoiceOriginalPdfApi", () => ({ invoiceOriginalPdfApi: api }));
vi.mock("@/v2/shared/stores/useV2ToastStore", () => ({
  useV2ToastStore: (sel: (s: { showToast: typeof showToast }) => unknown) =>
    sel({ showToast }),
}));
vi.mock("@/v2/shared/hooks/useV2Translation", () => ({
  useV2Translation: () => ({ t: (_k: string, f: string) => f, locale: "vi" }),
}));

import { useInvoiceOriginalPdf } from "./useInvoiceOriginalPdf";

function setup(enabled = true) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const invalidate = vi.spyOn(client, "invalidateQueries");
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const hook = renderHook(() => useInvoiceOriginalPdf("inv-1", enabled), {
    wrapper,
  });
  return { hook, invalidate };
}

describe("useInvoiceOriginalPdf", () => {
  beforeEach(() => {
    Object.values(api).forEach((fn) => fn.mockReset());
    showToast.mockReset();
  });

  it("chỉ đọc tra cứu khi enabled", async () => {
    setup(false);
    expect(api.getLookupInfo).not.toHaveBeenCalled();
    api.getLookupInfo.mockResolvedValue({ providerCode: "MISA" });
    const { hook } = setup(true);
    await waitFor(() =>
      expect(hook.result.current.lookup.data).toEqual({ providerCode: "MISA" }),
    );
    expect(api.getLookupInfo).toHaveBeenCalledWith("inv-1");
  });

  it("tải lại thành công: làm mới finance-invoices và báo thành công", async () => {
    api.download.mockResolvedValue({ success: true });
    const { hook, invalidate } = setup(false);
    await act(() => hook.result.current.download.mutateAsync());
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["finance-invoices"] });
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: ["v2-owner-files", "/api/v2/invoices/inv-1/attachments"],
    });
    expect(showToast).toHaveBeenCalledWith(
      expect.objectContaining({ variant: "success" }),
    );
  });

  it("tải lại không được (success=false) thì báo lỗi kèm lý do", async () => {
    api.download.mockResolvedValue({ success: false, pdfError: "Captcha sai" });
    const { hook } = setup(false);
    await act(() => hook.result.current.download.mutateAsync());
    expect(showToast).toHaveBeenCalledWith(
      expect.objectContaining({
        variant: "destructive",
        description: "Captcha sai",
      }),
    );
  });

  it("tải lên lỗi server và tệp bị từ chối đều báo lỗi", async () => {
    api.upload.mockRejectedValue({
      response: { data: { message: "Tệp tải lên không phải PDF hợp lệ" } },
    });
    const { hook } = setup(false);
    await act(async () => {
      await hook.result.current.upload
        .mutateAsync(new File(["x"], "a.pdf"))
        .catch(() => undefined);
    });
    expect(showToast).toHaveBeenLastCalledWith(
      expect.objectContaining({
        description: "Tệp tải lên không phải PDF hợp lệ",
      }),
    );
    act(() => hook.result.current.rejectUpload("size"));
    expect(showToast).toHaveBeenLastCalledWith(
      expect.objectContaining({ description: "Tệp vượt quá 10 MB" }),
    );
  });
});
