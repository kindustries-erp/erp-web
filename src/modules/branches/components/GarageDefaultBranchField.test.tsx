import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const permission = vi.hoisted(() => ({ allowed: true }));
vi.mock("@/shared/hooks/useHasPermission", () => ({
  useHasPermission: () => permission.allowed,
}));
vi.mock("../api/branchApi", () => ({
  getGarageDefaultBranchApi: vi.fn(),
  setGarageDefaultBranchApi: vi.fn(),
}));

import {
  getGarageDefaultBranchApi,
  setGarageDefaultBranchApi,
} from "../api/branchApi";
import { GarageDefaultBranchField } from "./GarageDefaultBranchField";

const BRANCHES = [
  { id: "pq", code: "PQ", name: "Phổ Quang", is_active: true },
  { id: "lvl", code: "LVL", name: "Lê Văn Lương", is_active: true },
  { id: "old", code: "OLD", name: "Chi nhánh cũ", is_active: false },
];

function renderField() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <GarageDefaultBranchField branches={BRANCHES} />
    </QueryClientProvider>,
  );
}

describe("GarageDefaultBranchField", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    permission.allowed = true;
    vi.mocked(getGarageDefaultBranchApi).mockResolvedValue({
      id: "pq",
      name: "Phổ Quang",
    });
    vi.mocked(setGarageDefaultBranchApi).mockResolvedValue({
      id: "lvl",
      name: "Lê Văn Lương",
    });
  });

  it("chọn chi nhánh khác thì hỏi xác nhận rồi mới lưu và tải lại", async () => {
    renderField();
    fireEvent.click(await screen.findByRole("button", { name: /Phổ Quang/ }));
    expect(screen.queryByText("Chi nhánh cũ")).toBeNull();
    fireEvent.click(await screen.findByText("Lê Văn Lương"));
    expect(
      await screen.findByText(/sẽ điền sẵn Lê Văn Lương\. Chứng từ đã lưu/),
    ).toBeInTheDocument();
    expect(setGarageDefaultBranchApi).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: /Xác nhận/ }));
    await waitFor(() =>
      expect(vi.mocked(setGarageDefaultBranchApi).mock.calls[0][0]).toBe("lvl"),
    );
    await waitFor(() =>
      expect(getGarageDefaultBranchApi).toHaveBeenCalledTimes(2),
    );
  });

  it("không có quyền thì ô bị khóa nhưng vẫn thấy giá trị", async () => {
    permission.allowed = false;
    renderField();
    expect(
      await screen.findByRole("button", { name: /Phổ Quang/ }),
    ).toBeDisabled();
  });
});
