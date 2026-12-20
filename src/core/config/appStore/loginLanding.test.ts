import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getProfileApi, loginApi } from "@/modules/auth/api/auth.core";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { useAppStore } from "./appStore";

// Không dùng `importOriginal`: auth.core → axios → authStore → auth.core là vòng
// import, authStore sẽ nhận bản thật.
vi.mock("@/modules/auth/api/auth.core", () => ({
  loginApi: vi.fn(),
  getProfileApi: vi.fn(),
  logoutApi: vi.fn(),
  impersonateApi: vi.fn(),
  changePasswordApi: vi.fn(),
  selfUpdateProfileApi: vi.fn(),
}));

const LOGIN = {
  accessToken: "token",
  refreshToken: "refresh",
  expiresIn: 3600,
  user: { id: "u1", email: "ai-test@example.com", status: "active" },
};
const PROFILE = {
  id: "u1",
  email: "ai-test@example.com",
  status: "active",
  permissions: [{ resource: "*", action: "*" }],
};

const activePage = () => {
  const { openTabs, currentInstanceId } = useAppStore.getState();
  return openTabs.find((t) => t.instanceId === currentInstanceId)?.pageKey;
};
const login = () => useAuthStore.getState().loginAction("a@b.c", "x");

/** Ghi lại trang và tab đang active đúng vào lúc shell được bật. */
function watchShellEntry() {
  const seen: {
    current: string;
    page?: string;
    loading: boolean;
    path: string;
  }[] = [];
  const stop = useAppStore.subscribe((s, prev) => {
    if (s.isLoggedIn && !prev.isLoggedIn) {
      seen.push({
        current: s.currentPage,
        page: activePage(),
        loading: useAuthStore.getState().loading,
        path: window.location.pathname,
      });
    }
  });
  return { seen, stop };
}

describe("đăng nhập chỉ vào shell khi đã biết trang đích", () => {
  beforeEach(() => {
    useAppStore.getState().logout();
    useAuthStore.getState().clearAuth();
    vi.mocked(loginApi).mockResolvedValue(LOGIN as never);
    vi.mocked(getProfileApi).mockResolvedValue(PROFILE as never);
    window.history.replaceState(null, "", "/");
  });
  afterEach(() => vi.clearAllMocks());

  it("chưa bật shell khi profile chưa về, nút đăng nhập vẫn quay", async () => {
    let resolveProfile!: (v: never) => void;
    vi.mocked(getProfileApi).mockReturnValue(
      new Promise((resolve) => (resolveProfile = resolve)),
    );
    const pending = login();
    await vi.waitFor(() => expect(getProfileApi).toHaveBeenCalled());
    expect(useAppStore.getState().isLoggedIn).toBe(false);
    expect(useAuthStore.getState().loading).toBe(true);

    resolveProfile(PROFILE as never);
    await pending;
    expect(useAppStore.getState().isLoggedIn).toBe(true);
    expect(useAuthStore.getState().loading).toBe(false);
  });

  it("tại / thì vào trang chủ đúng lúc shell bật, không tạo tab home", async () => {
    const { seen, stop } = watchShellEntry();
    await login();
    stop();
    expect(seen).toHaveLength(1);
    expect(seen[0]).toMatchObject({ current: "home", path: "/" });
    expect(seen[0].page).toBeUndefined();
  });

  it("có ?redirect nội bộ thì vào đúng trang đó", async () => {
    window.history.replaceState(null, "", "/login?redirect=/users-management");
    const { seen, stop } = watchShellEntry();
    await login();
    stop();
    expect(seen[0]).toMatchObject({
      page: "users-management",
      path: "/users-management",
    });
  });

  it("?redirect trỏ ra ngoài thì mở trang chủ, không rời site", async () => {
    window.history.replaceState(null, "", "/login?redirect=//evil.example");
    await login();
    expect(useAppStore.getState().currentPage).toBe("home");
    expect(window.location.host).not.toContain("evil");
    expect(window.location.pathname).toBe("/");
  });

  it("tải profile lỗi vẫn đăng nhập", async () => {
    vi.mocked(getProfileApi).mockRejectedValue(new Error("500"));
    await login();
    expect(useAppStore.getState().isLoggedIn).toBe(true);
    expect(activePage()).toBeUndefined();
  });

  it("phiên bị xoá trong lúc tải profile thì không vào shell", async () => {
    vi.mocked(getProfileApi).mockImplementation(async () => {
      useAuthStore.getState().clearAuth();
      throw new Error("401");
    });
    await expect(login()).rejects.toThrow();
    expect(useAppStore.getState().isLoggedIn).toBe(false);
  });
});
