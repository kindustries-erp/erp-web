import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { assetDetail, renderWithQuery } from "../test/fixedAssets.fixtures";
const api = vi.hoisted(() => ({
  asset: vi.fn(),
  run: vi.fn(),
  postRun: vi.fn(),
  reopenRun: vi.fn(),
  count: vi.fn(),
  saveCountLines: vi.fn(),
  closeCount: vi.fn(),
  createOpening: vi.fn(),
  importOpening: vi.fn(),
  categories: vi.fn(),
}));
vi.mock("../api/fixedAssetsApi", () => ({ fixedAssetsApi: api }));
vi.mock("@/v2/shared/api/v2BranchOptionsApi", () => ({
  v2BranchOptionsApi: {
    listBranchOptions: () =>
      Promise.resolve([{ value: "pq", label: "Phổ Quang" }]),
    listBranchScopeOptions: () => Promise.resolve([]),
  },
}));
import "../fixedAssets.locale";
import { AssetDrawer } from "./AssetDrawer";

const show = (canUpdate = true) =>
  renderWithQuery(
    <AssetDrawer
      assetId="a1"
      canUpdate={canUpdate}
      canDelete
      onClose={vi.fn()}
    />,
  );

describe("AssetDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.categories.mockResolvedValue([]);
  });

  it("thẻ nháp: có nút Đưa vào dùng, bấm vào mở form", async () => {
    api.asset.mockResolvedValue(
      assetDetail({ status: "DRAFT", inUseDate: null, monthlyAmount: 0 }),
    );
    show();
    fireEvent.click(
      await screen.findByRole("button", { name: "Đưa vào dùng" }),
    );
    expect(
      (await screen.findAllByText("Nơi chịu chi phí")).length,
    ).toBeGreaterThan(0);
  });

  it("không có quyền sửa thì không có nút Đưa vào dùng", async () => {
    api.asset.mockResolvedValue(assetDetail({ status: "DRAFT" }));
    show(false);
    expect(
      (await screen.findAllByText("Cầu nâng 2 trụ")).length,
    ).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: "Đưa vào dùng" })).toBeNull();
  });
});
