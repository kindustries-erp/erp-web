import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import {
  renderWithQuery,
  sampleGrid,
  sampleOverview,
} from "@/v2/core/attendance/test/attendance.fixtures";

const http = vi.hoisted(() => ({ get: vi.fn() }));
const auth = vi.hoisted(() => ({ actions: ["read"] as string[] }));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: http,
  V2_API_BASE_URL: "",
}));
vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (selector?: (s: object) => unknown) => {
    const state = {
      effectivePermissions: auth.actions.length
        ? [{ collection: "attendance", actions: auth.actions }]
        : [],
      accessToken: "token",
    };
    return selector ? selector(state) : state;
  },
}));
import { AttendancePage } from "./AttendancePage";

const BASE = "/api/v2/attendance-management";

describe("AttendancePage", () => {
  beforeEach(() => {
    http.get.mockReset();
    auth.actions = ["read"];
    window.history.replaceState(
      null,
      "",
      "/attendance-management?period=2027-01",
    );
    http.get.mockImplementation((url: string) =>
      Promise.resolve({
        data: url.endsWith("/overview") ? sampleOverview() : sampleGrid(),
      }),
    );
  });

  it("tổng quan theo chi nhánh, nhắc người chưa gán, chưa tải lưới", async () => {
    renderWithQuery(<AttendancePage />);
    expect((await screen.findAllByText("ĐT · Đào Trí")).length).toBeGreaterThan(
      0,
    );
    expect(screen.getByText(/1 nhân viên chưa gán/)).toBeInTheDocument();
    expect(http.get).toHaveBeenCalledWith(`${BASE}/overview`, {
      params: { period: "2027-01" },
    });
    expect(http.get).not.toHaveBeenCalledWith(
      `${BASE}/grid`,
      expect.anything(),
    );
  });

  it("mở bảng công của chi nhánh, tháng và chi nhánh giữ trên URL", async () => {
    renderWithQuery(<AttendancePage />);
    const open = await screen.findAllByRole("button", {
      name: "Mở bảng công",
    });
    fireEvent.click(open[1]);
    await waitFor(() =>
      expect(http.get).toHaveBeenCalledWith(`${BASE}/grid`, {
        params: { period: "2027-01", branchId: "dt" },
      }),
    );
    expect((await screen.findAllByText("Nguyễn Văn An")).length).toBe(1);
    expect(window.location.search).toContain("tab=sheet");
    expect(window.location.search).toContain("sheet=dt");
    expect(window.location.search).toContain("period=2027-01");
  });

  it("URL không ghi chi nhánh thì lấy chi nhánh đầu tiên có nhân viên", async () => {
    window.history.replaceState(null, "", "/attendance-management?tab=sheet");
    renderWithQuery(<AttendancePage />);
    await waitFor(() =>
      expect(http.get).toHaveBeenCalledWith(
        `${BASE}/grid`,
        expect.objectContaining({
          params: expect.objectContaining({ branchId: "dt" }),
        }),
      ),
    );
  });

  it("thiếu quyền xem thì không gọi API", async () => {
    auth.actions = [];
    renderWithQuery(<AttendancePage />);
    await Promise.resolve();
    expect(http.get).not.toHaveBeenCalled();
  });
});
