import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import {
  renderWithQuery,
  sampleOverview,
  sampleSetting,
  sampleSheet,
} from "@/v2/core/payroll/test/payroll.fixtures";

const http = vi.hoisted(() => ({ get: vi.fn() }));
const auth = vi.hoisted(() => ({
  actions: [] as string[],
  branchIds: [] as string[],
}));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: http,
  V2_API_BASE_URL: "",
}));
vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (selector?: (s: object) => unknown) => {
    const state = {
      effectivePermissions: auth.actions.length
        ? [
            {
              collection: "payroll",
              actions: auth.actions,
              branchIds: auth.branchIds,
            },
          ]
        : [],
      accessToken: "token",
    };
    return selector ? selector(state) : state;
  },
}));
import { PayrollPage } from "./PayrollPage";

const BASE = "/api/v2/payroll-finance";
const go = (query: string) =>
  window.history.replaceState(null, "", `/payroll-finance?${query}`);

describe("PayrollPage", () => {
  beforeEach(() => {
    http.get.mockReset();
    auth.actions = ["read", "update", "approve"];
    auth.branchIds = [];
    go("period=2027-01");
    http.get.mockImplementation((url: string) =>
      Promise.resolve({
        data: url.endsWith("/overview")
          ? sampleOverview()
          : url.endsWith("/settings")
            ? [sampleSetting()]
            : sampleSheet(),
      }),
    );
  });

  it("tổng quan trước, mở bảng lương của chi nhánh thì giữ trên URL", async () => {
    renderWithQuery(<PayrollPage />);
    const open = await screen.findAllByRole("button", {
      name: "Mở bảng lương",
    });
    expect(http.get).not.toHaveBeenCalledWith(
      `${BASE}/sheet`,
      expect.anything(),
    );
    fireEvent.click(open[1]);
    await waitFor(() =>
      expect(http.get).toHaveBeenCalledWith(`${BASE}/sheet`, {
        params: { period: "2027-01", branchId: "dt" },
      }),
    );
    expect(window.location.search).toContain("tab=sheet");
    expect(window.location.search).toContain("sheet=dt");
  });

  it("người giới hạn chi nhánh chỉ xem mức pháp định dù có quyền duyệt", async () => {
    go("tab=settings");
    const { unmount } = renderWithQuery(<PayrollPage />);
    await screen.findAllByRole("button", { name: "Duyệt" });
    unmount();
    auth.branchIds = ["dt"];
    renderWithQuery(<PayrollPage />);
    await screen.findAllByRole("button", { name: "Xem" });
    expect(screen.queryByRole("button", { name: "Duyệt" })).toBeNull();
  });

  it("thiếu quyền xem thì không gọi API", async () => {
    auth.actions = [];
    renderWithQuery(<PayrollPage />);
    await Promise.resolve();
    expect(http.get).not.toHaveBeenCalled();
  });
});
