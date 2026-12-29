import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { countDetail, renderWithQuery } from "../test/fixedAssets.fixtures";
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
import { AssetCountDrawer } from "./AssetCountDrawer";

const show = () =>
  renderWithQuery(
    <AssetCountDrawer countId="k1" canUpdate canDelete onClose={vi.fn()} />,
  );

describe("AssetCountDrawer", () => {
  beforeEach(() => vi.clearAllMocks());

  it("còn dòng chưa có kết quả thì chưa chốt được; ghi chú thì lưu đúng dòng đó", async () => {
    api.count.mockResolvedValue(countDetail());
    api.saveCountLines.mockResolvedValue(undefined);
    show();
    expect(
      await screen.findByRole("button", { name: /Chốt kiểm kê/ }),
    ).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Ghi chú TS2701-001"), {
      target: { value: "trầy sơn" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Lưu" }));
    await waitFor(() =>
      expect(api.saveCountLines).toHaveBeenCalledWith("k1", [
        { id: "l1", result: null, note: "trầy sơn" },
      ]),
    );
  });

  it("biên bản đã chốt chỉ xem", async () => {
    api.count.mockResolvedValue({ ...countDetail(), status: "CLOSED" });
    show();
    expect(await screen.findByText("Đã chốt")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Lưu" })).toBeNull();
  });
});
