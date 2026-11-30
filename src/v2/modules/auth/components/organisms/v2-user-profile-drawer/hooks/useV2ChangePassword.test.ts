import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { AxiosError } from "axios";
import { useV2ChangePassword } from "./useV2ChangePassword";
import * as api from "@/v2/modules/auth/api/v2AuthApi";

const mockLogout = vi.fn().mockResolvedValue(undefined);

vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (selector: (s: Record<string, unknown>) => unknown) =>
    selector({
      logoutAction: mockLogout,
    }),
}));

vi.mock("@/v2/modules/auth/api/v2AuthApi", () => ({
  changeV2Password: vi.fn(),
}));

describe("useV2ChangePassword", () => {
  const onClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("báo lỗi khi mật khẩu hiện tại trống", async () => {
    const { result } = renderHook(() => useV2ChangePassword(onClose));
    act(() => {
      result.current.setNewPassword("newpass123");
      result.current.setConfirmPassword("newpass123");
    });

    let ok = true;
    await act(async () => {
      ok = await result.current.handleSubmit();
    });

    expect(ok).toBe(false);
    expect(result.current.errorKey).toBe("oldPasswordRequired");
    expect(api.changeV2Password).not.toHaveBeenCalled();
  });

  it("báo lỗi khi mật khẩu mới dưới 8 ký tự hoặc vượt quá 72 ký tự", async () => {
    const { result } = renderHook(() => useV2ChangePassword(onClose));
    act(() => {
      result.current.setOldPassword("oldpass123");
      result.current.setNewPassword("short");
      result.current.setConfirmPassword("short");
    });

    await act(async () => {
      await result.current.handleSubmit();
    });
    expect(result.current.errorKey).toBe("tooShort");

    act(() => {
      const longPwd = "a".repeat(73);
      result.current.setNewPassword(longPwd);
      result.current.setConfirmPassword(longPwd);
    });

    await act(async () => {
      await result.current.handleSubmit();
    });
    expect(result.current.errorKey).toBe("tooLong");
  });

  it("báo lỗi khi xác nhận mật khẩu không khớp", async () => {
    const { result } = renderHook(() => useV2ChangePassword(onClose));
    act(() => {
      result.current.setOldPassword("oldpass123");
      result.current.setNewPassword("newpass123");
      result.current.setConfirmPassword("otherpass1");
    });

    await act(async () => {
      await result.current.handleSubmit();
    });
    expect(result.current.errorKey).toBe("mismatch");
  });

  it("đổi mật khẩu thành công, xóa form và bật success", async () => {
    vi.mocked(api.changeV2Password).mockResolvedValueOnce(undefined);
    const { result } = renderHook(() => useV2ChangePassword(onClose));

    act(() => {
      result.current.setOldPassword("oldpass123");
      result.current.setNewPassword("newpass123");
      result.current.setConfirmPassword("newpass123");
    });

    let ok = false;
    await act(async () => {
      ok = await result.current.handleSubmit();
    });

    expect(ok).toBe(true);
    expect(api.changeV2Password).toHaveBeenCalledWith({
      oldPassword: "oldpass123",
      newPassword: "newpass123",
    });
    expect(result.current.success).toBe(true);
    expect(result.current.oldPassword).toBe("");
    expect(result.current.isDirty).toBe(false);
  });

  it("hiển thị thông báo lỗi từ API khi sai mật khẩu cũ", async () => {
    const axiosErr = new AxiosError("Unauthorized");
    axiosErr.response = {
      data: { message: "Mật khẩu cũ không đúng" },
      status: 401,
      statusText: "Unauthorized",
      headers: {},
      config: {} as never,
    };
    vi.mocked(api.changeV2Password).mockRejectedValueOnce(axiosErr);

    const { result } = renderHook(() => useV2ChangePassword(onClose));
    act(() => {
      result.current.setOldPassword("wrongpass");
      result.current.setNewPassword("newpass123");
      result.current.setConfirmPassword("newpass123");
    });

    await act(async () => {
      await result.current.handleSubmit();
    });

    expect(result.current.success).toBe(false);
    expect(result.current.errorMessage).toBe("Mật khẩu cũ không đúng");
  });

  it("handleLogoutNow gọi logoutAction và onClose", async () => {
    const { result } = renderHook(() => useV2ChangePassword(onClose));
    await act(async () => {
      await result.current.handleLogoutNow();
    });

    expect(mockLogout).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
