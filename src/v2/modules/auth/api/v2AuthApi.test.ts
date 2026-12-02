import { describe, it, expect, vi } from "vitest";
import { executeV2Login, fetchV2Profile, updateV2Profile } from "./v2AuthApi";
import * as sessions from "@/v2/shared/api/authSessionsApi";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";

vi.mock("@/v2/shared/api/authSessionsApi", () => ({
  AUTH_SESSIONS_PATH: "/api/v2/auth-sessions",
  loginSession: vi.fn(),
}));

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  V2_API_BASE_URL: "http://localhost:10000",
  v2HttpClient: {
    get: vi.fn(),
    patch: vi.fn(),
  },
}));

describe("executeV2Login", () => {
  it("calls the V2 login helper with the identical payload and returns its data", async () => {
    const mockResponse = {
      accessToken: "mock-token",
      refreshToken: "mock-refresh",
      expiresIn: 3600,
      tokenType: "Bearer",
      user: {
        id: "u1",
        email: "admin@liouni.com",
        status: "ACTIVE",
        employeeId: null,
      },
    } satisfies sessions.LoginSessionData;
    vi.mocked(sessions.loginSession).mockResolvedValueOnce(mockResponse);

    const payload = { email: "admin@liouni.com", password: "password123" };
    const result = await executeV2Login(payload);

    expect(sessions.loginSession).toHaveBeenCalledWith(
      expect.any(String),
      payload,
    );
    expect(result).toEqual(mockResponse);
  });
});

describe("V2 profile API", () => {
  it("fetchV2Profile gọi GET /api/v2/auth-sessions/profile và trả data", async () => {
    const profile = {
      id: "u1",
      email: "admin@liouni.com",
      status: "ACTIVE",
      employeeId: "e1",
      roleName: "Admin",
      employee: {
        id: "e1",
        employeeCode: "NV001",
        fullName: "Admin",
        email: "admin@liouni.com",
        phone: "0901234567",
        department: "Kỹ thuật",
        notes: null,
        status: "ACTIVE",
        userId: "u1",
      },
    };
    vi.mocked(v2HttpClient.get).mockResolvedValueOnce({
      data: { message: "OK", data: profile },
    });

    const result = await fetchV2Profile();

    expect(v2HttpClient.get).toHaveBeenCalledWith(
      "/api/v2/auth-sessions/profile",
    );
    expect(result).toEqual(profile);
  });

  it("updateV2Profile gọi PATCH /api/v2/auth-sessions/profile và trả data", async () => {
    const updated = {
      id: "u1",
      email: "admin@liouni.com",
      fullName: "Nguyễn Văn A",
      phone: "0901234567",
      department: "Kỹ thuật",
      notes: "Ghi chú",
    };
    vi.mocked(v2HttpClient.patch).mockResolvedValueOnce({
      data: { message: "OK", data: updated },
    });

    const payload = { fullName: "Nguyễn Văn A", phone: "0901234567" };
    const result = await updateV2Profile(payload);

    expect(v2HttpClient.patch).toHaveBeenCalledWith(
      "/api/v2/auth-sessions/profile",
      payload,
    );
    expect(result).toEqual(updated);
  });
});
