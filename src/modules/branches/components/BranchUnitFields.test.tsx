import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const permission = vi.hoisted(() => ({ allowed: true }));
vi.mock("@/shared/hooks/useHasPermission", () => ({
  useHasPermission: () => permission.allowed,
}));
vi.mock("../api/branchApi", async (original) => ({
  ...(await original<typeof import("../api/branchApi")>()),
  getBranchUnitsApi: vi.fn(),
  assignBranchUnitApi: vi.fn(),
}));

import { assignBranchUnitApi, getBranchUnitsApi } from "../api/branchApi";
import { BranchUnitFields } from "./BranchUnitFields";

const BRANCHES = [
  { id: "pq", code: "PQ", name: "Phổ Quang", is_active: true },
  { id: "q7", code: "Q7", name: "Quận 7", is_active: true },
  { id: "old", code: "OLD", name: "Chi nhánh cũ", is_active: false },
];
const renderFields = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <BranchUnitFields branches={BRANCHES} />
    </QueryClientProvider>,
  );
const garage = () => within(screen.getByTestId("branch-unit-garage"));

describe("BranchUnitFields", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    permission.allowed = true;
    vi.mocked(getBranchUnitsApi).mockResolvedValue([
      { unitKey: "garage", branchId: "pq", branchName: "Phổ Quang" },
      { unitKey: "dao-tri", branchId: null, branchName: null },
    ]);
    vi.mocked(assignBranchUnitApi).mockResolvedValue();
  });

  it("đổi chi nhánh của nhóm: hỏi xác nhận rồi mới lưu và tải lại", async () => {
    renderFields();
    expect(screen.getByText("Lê Văn Lương")).toBeInTheDocument();
    fireEvent.click(await garage().findByRole("button", { name: /Phổ Quang/ }));
    expect(screen.queryByText("Chi nhánh cũ")).toBeNull();
    fireEvent.click(await screen.findByText("Quận 7"));
    expect(
      await screen.findByText(/Menu Garage sẽ mở dữ liệu của Quận 7/),
    ).toBeInTheDocument();
    expect(assignBranchUnitApi).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: /Xác nhận/ }));
    await waitFor(() =>
      expect(assignBranchUnitApi).toHaveBeenCalledWith("garage", "q7"),
    );
    await waitFor(() => expect(getBranchUnitsApi).toHaveBeenCalledTimes(2));
  });

  it("không có quyền thì ô bị khóa nhưng vẫn thấy giá trị", async () => {
    permission.allowed = false;
    renderFields();
    expect(
      await garage().findByRole("button", { name: /Phổ Quang/ }),
    ).toBeDisabled();
  });
});
