import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getProfileApi, impersonateApi } from "@/modules/auth/api/auth.core";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { useAppStore } from "./appStore";

vi.mock("@/modules/auth/api/auth.core", () => ({
  loginApi: vi.fn(),
  getProfileApi: vi.fn(),
  logoutApi: vi.fn(),
  impersonateApi: vi.fn(),
  changePasswordApi: vi.fn(),
  selfUpdateProfileApi: vi.fn(),
}));

const profileOf = (email: string) => ({
  id: email,
  email,
  status: "active",
  permissions: [{ resource: "*", action: "*" }],
});
const ADMIN = "admin-1@liouni.com";
const TARGET = "ai-test@example.com";

/** Trạng thái cờ vào mọi lúc hồ sơ đổi và lúc tab đổi. */
function watch() {
  const flags: boolean[] = [];
  const record = () => flags.push(useAuthStore.getState().switchingSession);
  const stopAuth = useAuthStore.subscribe((s, p) => {
    if (s.employee?.email !== p.employee?.email) record();
  });
  const stopApp = useAppStore.subscribe((s, p) => {
    if (s.openTabs !== p.openTabs) record();
  });
  return { flags, stop: () => (stopAuth(), stopApp()) };
}

describe("chuyển phiên dưới quyền", () => {
  beforeEach(() => {
    useAppStore.getState().login();
    useAuthStore.setState({
      accessToken: "admin-token",
      refreshToken: "r",
      profile: { id: "1", email: ADMIN, status: "active" },
      impersonation: { active: false },
    });
    vi.mocked(impersonateApi).mockResolvedValue({
      accessToken: "target-token",
    } as never);
  });
  afterEach(() => {
    vi.clearAllMocks();
    useAuthStore.getState().clearAuth();
    localStorage.clear();
  });

  it("cờ bật suốt lúc đổi hồ sơ, tab; tắt khi xong (cả hai chiều)", async () => {
    vi.mocked(getProfileApi).mockResolvedValue(profileOf(TARGET) as never);
    const into = watch();
    await useAuthStore.getState().impersonateAction("u2");
    into.stop();
    expect(into.flags.length).toBeGreaterThan(1);
    expect(into.flags.every(Boolean)).toBe(true);
    expect(useAuthStore.getState().switchingSession).toBe(false);

    vi.mocked(getProfileApi).mockResolvedValue(profileOf(ADMIN) as never);
    const back = watch();
    await useAuthStore.getState().stopImpersonationAction();
    back.stop();
    expect(back.flags.every(Boolean)).toBe(true);
    expect(useAuthStore.getState().switchingSession).toBe(false);
  });

  it("server từ chối thì cờ không kẹt", async () => {
    vi.mocked(impersonateApi).mockRejectedValue(new Error("403"));
    await expect(
      useAuthStore.getState().impersonateAction("u2"),
    ).rejects.toThrow();
    expect(useAuthStore.getState().switchingSession).toBe(false);
  });
});
