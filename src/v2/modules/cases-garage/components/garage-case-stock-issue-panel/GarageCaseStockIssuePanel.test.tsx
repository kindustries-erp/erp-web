import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { GarageCaseStockIssuePanel } from "./GarageCaseStockIssuePanel";

vi.mock("@/v2/shared/hooks/useV2Translation", () => ({
  useV2Translation: () => ({ t: (k: string, fb?: string) => fb ?? k }),
}));
const invalidate = vi.hoisted(() => vi.fn());
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => "client",
}));
vi.mock("../../api/queries/invalidateCaseData", () => ({
  invalidateCaseData: invalidate,
}));
vi.mock("@/v2/modules/inventory-movements-garage", () => ({
  garageStockIssueConfig: {},
}));
vi.mock("@/v2/core/inventory-movements", () => ({
  StockVoucherStatusBadge: ({ status }: { status: string }) => (
    <span>{status}</span>
  ),
  StockIssueDrawer: ({
    id,
    onClose,
    onChanged,
  }: {
    id: string;
    onClose: () => void;
    onChanged?: () => void;
  }) => (
    <div>
      drawer {id}
      <button onClick={onChanged}>ghi sổ xong</button>
      <button onClick={onClose}>đóng drawer</button>
    </div>
  ),
}));

const issue = {
  id: "i1",
  voucherNo: "XK-0001",
  status: "DRAFT",
  pendingReason: "ITEM_NOT_IN_CATALOG",
  pendingItemCodes: ["PT-9"],
};

describe("GarageCaseStockIssuePanel", () => {
  it("hiện số phiếu, trạng thái và lý do chờ; bấm số phiếu mở drawer phiếu xuất", () => {
    render(<GarageCaseStockIssuePanel issue={issue} />);

    expect(screen.getByText("DRAFT")).toBeDefined();
    expect(
      screen.getByText(
        "Chưa ghi sổ được vì mã hàng chưa có trong danh mục: PT-9",
      ),
    ).toBeDefined();
    expect(screen.queryByText("drawer i1")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /XK-0001/ }));
    expect(screen.getByText("drawer i1")).toBeDefined();
    // Lệnh trên phiếu xuất xong thì phiếu dịch vụ tải lại để panel theo trạng thái mới
    fireEvent.click(screen.getByText("ghi sổ xong"));
    expect(invalidate).toHaveBeenCalledWith("client");
    fireEvent.click(screen.getByText("đóng drawer"));
    expect(screen.queryByText("drawer i1")).toBeNull();
  });

  it("phiếu đã ghi sổ thì không hiện lý do chờ", () => {
    render(
      <GarageCaseStockIssuePanel
        issue={{ ...issue, status: "POSTED", pendingReason: null }}
      />,
    );
    expect(screen.queryByText(/Chưa ghi sổ được/)).toBeNull();
  });
});
