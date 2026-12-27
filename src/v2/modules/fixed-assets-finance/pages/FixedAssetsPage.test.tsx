import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import {
  assetDetail,
  renderWithQuery,
} from "@/v2/core/fixed-assets/test/fixedAssets.fixtures";

const http = vi.hoisted(() => ({ get: vi.fn() }));
const auth = vi.hoisted(() => ({ actions: ["read"] as string[] }));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({ v2HttpClient: http }));
vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (selector?: (s: object) => unknown) => {
    const state = {
      effectivePermissions: auth.actions.length
        ? [{ collection: "fixed_assets", actions: auth.actions }]
        : [],
      accessToken: "token",
    };
    return selector ? selector(state) : state;
  },
}));
import { FixedAssetsPage } from "./FixedAssetsPage";

const page = (items: object[]) => ({
  data: { items, pagination: { page: 1, pageSize: 20, total: items.length } },
});

describe("FixedAssetsPage", () => {
  beforeEach(() => {
    http.get.mockReset();
    window.history.replaceState(null, "", "/fixed-assets-finance");
    http.get.mockImplementation((url: string) =>
      Promise.resolve(
        url.endsWith("/assets/a1")
          ? { data: assetDetail() }
          : page(url.endsWith("/assets") ? [assetDetail()] : []),
      ),
    );
  });

  it("sáu tab, bảng sổ tài sản; người chỉ xem không có nút nhập đầu kỳ", async () => {
    auth.actions = ["read"];
    renderWithQuery(<FixedAssetsPage />);
    expect((await screen.findAllByText("TS2701-001")).length).toBeGreaterThan(
      0,
    );
    for (const name of [
      "Sổ tài sản",
      "Tính hằng tháng",
      "Biến động",
      "Kiểm kê",
      "Báo cáo",
      "Nhóm tài sản",
    ])
      expect(screen.getAllByText(name).length, name).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: "Nhập đầu kỳ" })).toBeNull();
  });

  it("link ?open mở thẻ rồi bỏ tham số; người có quyền tạo thấy nút nhập đầu kỳ", async () => {
    auth.actions = ["read", "create"];
    window.history.replaceState(null, "", "/fixed-assets-finance?open=a1");
    renderWithQuery(<FixedAssetsPage />);
    expect(await screen.findByText("Các tháng đã trích")).toBeInTheDocument();
    await waitFor(() => expect(window.location.search).not.toContain("open="));
    fireEvent.click(screen.getByRole("button", { name: "Nhập đầu kỳ" }));
    expect(await screen.findByText("Nhập tài sản đầu kỳ")).toBeInTheDocument();
  });

  it("thiếu quyền xem thì không gọi API tài sản", async () => {
    auth.actions = [];
    renderWithQuery(<FixedAssetsPage />);
    await waitFor(() => expect(document.body.textContent).toBeTruthy());
    expect(http.get).not.toHaveBeenCalled();
  });
});
