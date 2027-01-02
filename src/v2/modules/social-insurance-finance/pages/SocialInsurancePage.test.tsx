import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  renderWithQuery,
  sampleOverview,
  sampleSheet,
} from "@/v2/core/social-insurance/test/insurance.fixtures";

const http = vi.hoisted(() => ({ get: vi.fn() }));
const auth = vi.hoisted(() => ({ actions: [] as string[] }));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: http,
  V2_API_BASE_URL: "",
}));
vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (selector?: (s: object) => unknown) => {
    const state = {
      effectivePermissions: auth.actions.length
        ? [{ collection: "social_insurance", actions: auth.actions }]
        : [],
      accessToken: "token",
    };
    return selector ? selector(state) : state;
  },
}));
import { SocialInsurancePage } from "./SocialInsurancePage";

describe("SocialInsurancePage", () => {
  beforeEach(() => {
    http.get.mockReset();
    auth.actions = ["read"];
    window.history.replaceState(
      null,
      "",
      "/social-insurance-finance?period=2027-02",
    );
    http.get.mockImplementation((url: string) =>
      Promise.resolve({
        data: url.endsWith("/overview") ? sampleOverview() : sampleSheet(),
      }),
    );
  });

  it("mở bảng đóng của chi nhánh từ tổng quan", async () => {
    renderWithQuery(<SocialInsurancePage />);
    const open = await screen.findAllByRole("button", { name: "Mở bảng đóng" });
    fireEvent.click(open[1]);
    await waitFor(() =>
      expect(http.get).toHaveBeenCalledWith(
        "/api/v2/social-insurance-finance/sheet",
        { params: { period: "2027-02", branchId: "dt" } },
      ),
    );
    expect(window.location.search).toContain("tab=sheet");
  });

  it("thiếu quyền thì không gọi API", async () => {
    auth.actions = [];
    renderWithQuery(<SocialInsurancePage />);
    await Promise.resolve();
    expect(http.get).not.toHaveBeenCalled();
  });
});
