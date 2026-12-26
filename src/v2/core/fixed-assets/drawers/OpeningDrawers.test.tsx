import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { renderWithQuery } from "../test/fixedAssets.fixtures";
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
import { OpeningAssetDrawer } from "./OpeningAssetDrawer";
import { OpeningImportDrawer } from "./OpeningImportDrawer";

describe("nhập đầu kỳ", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.categories.mockResolvedValue([]);
  });

  it("thiếu ô bắt buộc thì báo tại ô, không gọi API", async () => {
    renderWithQuery(<OpeningAssetDrawer onClose={vi.fn()} />);
    fireEvent.click(await screen.findByRole("button", { name: "Lưu" }));
    expect(
      (await screen.findAllByText("Trường này là bắt buộc")).length,
    ).toBeGreaterThanOrEqual(5);
    expect(api.createOpening).not.toHaveBeenCalled();
  });

  const pick = async () => {
    const file = new File(["x"], "dau-ky.xlsx");
    await screen.findByText("File Excel");
    fireEvent.change(document.querySelector('input[type="file"]')!, {
      target: { files: [file] },
    });
    return file;
  };

  it("file còn lỗi thì hiện từng dòng và khóa nút ghi", async () => {
    api.importOpening.mockResolvedValue({
      validCount: 1,
      errorCount: 1,
      errors: [{ row: 3, column: "Giá gốc", message: "Phải lớn hơn 0" }],
      rows: [],
    });
    renderWithQuery(<OpeningImportDrawer onClose={vi.fn()} />);
    await pick();
    expect(await screen.findByText("Phải lớn hơn 0")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Ghi 1 tài sản/ }),
    ).toBeDisabled();
  });

  it("file sạch thì kiểm tra trước, bấm Ghi mới lưu", async () => {
    api.importOpening.mockResolvedValue({
      validCount: 2,
      errorCount: 0,
      errors: [],
      rows: [],
    });
    renderWithQuery(<OpeningImportDrawer onClose={vi.fn()} />);
    const file = await pick();
    const button = await screen.findByRole("button", { name: /Ghi 2 tài sản/ });
    await waitFor(() => expect(button).toBeEnabled());
    expect(api.importOpening).toHaveBeenLastCalledWith(file, true);
    fireEvent.click(button);
    await waitFor(() =>
      expect(api.importOpening).toHaveBeenLastCalledWith(file, false),
    );
  });
});
