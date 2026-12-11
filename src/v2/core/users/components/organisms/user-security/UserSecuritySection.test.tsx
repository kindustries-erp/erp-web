import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { V2ErpResource } from "@/v2/shared/types";
import { createUserKeys } from "../../../api/userKeys";
import type { UserApi } from "../../../api/userApi.type";
import type { UserModuleConfig } from "../../../users.config.type";
import { useUserSecurityTab } from "../../../hooks/useUserSecurityTab";
import { UserSecuritySection } from "./UserSecuritySection";
import "../../../users.locale";

const api = vi.hoisted(() => ({
  list: vi.fn(),
  options: vi.fn(),
  get: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  activate: vi.fn(),
  deactivate: vi.fn(),
  resetPassword: vi.fn(),
  timeline: vi.fn(),
}));

const config: UserModuleConfig = {
  api: api as unknown as UserApi,
  keys: createUserKeys(["test-users-security"]),
  tableId: "test-users-security-table",
  permissionCollection: V2ErpResource.ADMIN_USERS,
  requiredFields: [],
  viewVisibility: {},
};

const t = (_key: string, fallback?: string) => fallback ?? _key;

describe("UserSecuritySection & useUserSecurityTab", () => {
  const writeText = vi.fn().mockResolvedValue(undefined);

  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
  });

  it("tạo mật khẩu ngẫu nhiên, sao chép và kiểm tra khớp mật khẩu", async () => {
    const client = new QueryClient();
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(
      () => useUserSecurityTab({ userId: "u1", config }),
      { wrapper },
    );

    const { rerender } = render(
      <UserSecuritySection state={result.current} viewing={false} t={t} />,
    );

    act(() => {
      result.current.generate();
    });
    rerender(
      <UserSecuritySection state={result.current} viewing={false} t={t} />,
    );

    expect(result.current.newPassword).toHaveLength(12);
    expect(result.current.confirmPassword).toBe(result.current.newPassword);
    expect(result.current.canSubmit).toBe(true);
    expect(screen.getByText("Mạnh")).toBeInTheDocument();
    expect(screen.getByText("Mật khẩu khớp")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Sao chép" }));
    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith(result.current.newPassword),
    );

    act(() => {
      result.current.setConfirmPassword("khong-khop");
    });
    rerender(
      <UserSecuritySection state={result.current} viewing={false} t={t} />,
    );
    expect(result.current.canSubmit).toBe(false);
    expect(
      screen.getByText("Mật khẩu xác nhận không khớp"),
    ).toBeInTheDocument();

    rerender(<UserSecuritySection state={result.current} viewing t={t} />);
    expect(screen.queryByRole("button", { name: "Tạo ngẫu nhiên" })).toBeNull();
    expect(screen.getByText("••••••••")).toBeInTheDocument();
  });
});
