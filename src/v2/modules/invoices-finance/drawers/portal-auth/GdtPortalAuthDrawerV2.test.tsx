import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
  syncPortal: vi.fn(),
  bulkDownloadXml: vi.fn(),
  importXml: vi.fn(),
  login: vi.fn(),
  startOriginalPdfSync: vi.fn(),
  getPortalConfig: vi.fn(),
  getCaptcha: vi.fn(),
}));
const showToast = vi.hoisted(() => vi.fn());

vi.mock("../../api/einvoiceSyncFinanceApi", () => ({
  einvoiceSyncFinanceApi: api,
}));
vi.mock("@/v2/shared/stores/useV2ToastStore", () => ({
  useV2ToastStore: (sel: (s: { showToast: typeof showToast }) => unknown) =>
    sel({ showToast }),
}));
vi.mock("@/v2/shared/hooks/useV2Translation", () => ({
  useV2Translation: () => ({
    t: (key: string, fallback?: string) => fallback ?? key,
    locale: "vi",
  }),
}));
vi.mock("./portalCaptcha.helper", () => ({
  buildPortalCaptchaView: (dto?: { key?: string }) =>
    dto?.key
      ? { key: dto.key, img: "data:image/png;base64,x", autoText: "AB12" }
      : null,
}));

import { GdtPortalAuthDrawerV2 } from "./GdtPortalAuthDrawerV2";

function renderDrawer(onClose = vi.fn()) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  render(<GdtPortalAuthDrawerV2 open onClose={onClose} />, { wrapper });
  return onClose;
}

const submitButton = () =>
  screen.getByRole("button", { name: "Đăng nhập & Lưu" });

describe("GdtPortalAuthDrawerV2", () => {
  beforeEach(() => {
    Object.values(api).forEach((fn) => fn.mockReset());
    showToast.mockReset();
    api.getPortalConfig.mockResolvedValue({
      hasToken: false,
      hasCookies: false,
      username: "0318334886",
      hasPassword: true,
    });
    api.getCaptcha.mockResolvedValue({ key: "ck", content: "<svg/>" });
  });

  it("điền sẵn tài khoản và captcha tự giải; mật khẩu đã lưu thì không bắt nhập", async () => {
    api.login.mockResolvedValue({ success: true, hasToken: true, message: "" });
    const onClose = renderDrawer();
    expect(await screen.findByDisplayValue("0318334886")).toBeInTheDocument();
    expect(await screen.findByDisplayValue("AB12")).toBeInTheDocument();
    fireEvent.click(submitButton());
    await waitFor(() =>
      expect(api.login).toHaveBeenCalledWith({
        username: "0318334886",
        password: undefined,
        cvalue: "AB12",
        ckey: "ck",
      }),
    );
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(showToast).toHaveBeenCalledWith(
      expect.objectContaining({ variant: "success" }),
    );
  });

  it("thiếu mật khẩu (chưa lưu) thì báo lỗi tại ô, không gọi API", async () => {
    api.getPortalConfig.mockResolvedValue({
      hasToken: false,
      hasCookies: false,
      username: "0318334886",
      hasPassword: false,
    });
    renderDrawer();
    await screen.findByDisplayValue("AB12");
    fireEvent.click(submitButton());
    expect(await screen.findByText("Bắt buộc nhập")).toBeInTheDocument();
    expect(api.login).not.toHaveBeenCalled();
  });

  it("đăng nhập lỗi thì báo lỗi server và lấy captcha mới", async () => {
    api.login.mockRejectedValue({
      response: { data: { message: "Sai captcha" } },
    });
    renderDrawer();
    await screen.findByDisplayValue("AB12");
    fireEvent.click(submitButton());
    await waitFor(() =>
      expect(showToast).toHaveBeenCalledWith({
        title: "Sai captcha",
        variant: "destructive",
      }),
    );
    await waitFor(() => expect(api.getCaptcha).toHaveBeenCalledTimes(2));
  });
});
