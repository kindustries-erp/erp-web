import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import {
  renderWithQuery,
  runPreview,
} from "../../../test/fixedAssets.fixtures";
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
vi.mock("../../../api/fixedAssetsApi", () => ({ fixedAssetsApi: api }));
vi.mock("@/v2/shared/api/v2BranchOptionsApi", () => ({
  v2BranchOptionsApi: {
    listBranchOptions: () =>
      Promise.resolve([{ value: "pq", label: "Phổ Quang" }]),
    listBranchScopeOptions: () => Promise.resolve([]),
  },
}));
import "../../../fixedAssets.locale";
import { AssetRunPanel } from "./AssetRunPanel";

const show = (canApprove = true) =>
  renderWithQuery(
    <AssetRunPanel canApprove={canApprove} onOpenAsset={vi.fn()} />,
  );

describe("AssetRunPanel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.run.mockResolvedValue(runPreview());
  });

  it("chốt chỉ chạy sau khi xác nhận", async () => {
    api.postRun.mockResolvedValue({});
    show();
    fireEvent.click(await screen.findByRole("button", { name: "Chốt" }));
    expect(api.postRun).not.toHaveBeenCalled();
    expect(await screen.findByText(/Chốt tháng/)).toBeInTheDocument();
    const buttons = screen.getAllByRole("button", { name: "Chốt" });
    fireEvent.click(buttons[buttons.length - 1]);
    await waitFor(() =>
      expect(api.postRun).toHaveBeenCalledWith(expect.any(String), "pq"),
    );
  });

  it("không có quyền duyệt thì chỉ xem", async () => {
    show(false);
    expect((await screen.findAllByText("Phổ Quang")).length).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: "Chốt" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Bỏ chốt" })).toBeNull();
  });
});
