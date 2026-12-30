import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { financialSummary } from "@/v2/core/cases-garage/components/garage-case-financials/mocks/garageCaseFinancials.fixture";
import { caseSettlement } from "@/v2/core/cases-garage/components/garage-case-settlement/mocks/garageCaseSettlement.fixture";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useCaseSettlementQuery } from "../../api/queries/useCaseSettlement";
import { GarageCaseFinancialsPanel } from "./GarageCaseFinancialsPanel";

vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: vi.fn(),
}));
vi.mock("../../api/queries/useCaseSettlement", () => ({
  useCaseSettlementQuery: vi.fn(),
}));
vi.mock("../../api/queries/useCaseDetailQueries", () => ({
  useCaseFinancialSummaryQuery: () => ({ data: financialSummary() }),
}));
vi.mock("../garage-case-settlement-panel", () => ({
  GarageCaseSettlementPanel: () => <p>danh sách khoản</p>,
}));
vi.mock("../garage-case-vouchers-panel", () => ({
  GarageCaseVouchersPanel: () => <p>danh sách phiếu thu chi</p>,
  GarageCaseVoucherCreateButton: ({
    scope,
  }: {
    scope: { canReceive: boolean };
  }) => <p>{`khoản khác, thu ở đây: ${scope.canReceive}`}</p>,
}));
vi.mock("../garage-case-stock-issue-panel", () => ({
  GarageCaseStockIssuePanel: () => null,
}));

const settlement = vi.mocked(useCaseSettlementQuery);
const show = () =>
  render(
    <GarageCaseFinancialsPanel
      caseId="c1"
      performance={{} as never}
      onOpenDocument={vi.fn()}
    />,
  );

beforeEach(() => {
  settlement
    .mockReset()
    .mockReturnValue({ data: caseSettlement(), isPending: false } as never);
});

describe("GarageCaseFinancialsPanel", () => {
  it("có quyền xem công nợ: một bảng đối soát, nút Khoản khác ở tiêu đề, không còn danh sách phiếu riêng", () => {
    vi.mocked(useV2HasPermission).mockReturnValue(true);
    show();
    expect(settlement).toHaveBeenCalledWith("c1", true);
    expect(screen.getByText("Đối soát thu chi")).toBeInTheDocument();
    expect(screen.getByText("danh sách khoản")).toBeInTheDocument();
    expect(
      screen.getByText("khoản khác, thu ở đây: false"),
    ).toBeInTheDocument();
    expect(screen.queryByText("danh sách phiếu thu chi")).toBeNull();
  });

  it("không có quyền: không gọi API khoản, vẫn thấy tổng và danh sách phiếu", () => {
    vi.mocked(useV2HasPermission).mockReturnValue(false);
    settlement.mockReturnValue({ data: undefined, isPending: true } as never);
    show();
    expect(settlement).toHaveBeenCalledWith("c1", false);
    expect(screen.queryByText("danh sách khoản")).toBeNull();
    expect(screen.getByTestId("garage-case-receivables")).toHaveTextContent(
      "10.000.000",
    );
    expect(screen.getByText("danh sách phiếu thu chi")).toBeInTheDocument();
  });

  it("đang tải thì chưa liệt kê phiếu; tải bảng đối soát lỗi thì liệt kê phiếu", () => {
    vi.mocked(useV2HasPermission).mockReturnValue(true);
    settlement.mockReturnValue({ data: undefined, isPending: true } as never);
    const { unmount } = show();
    expect(screen.queryByTestId("garage-case-financials")).toBeNull();
    expect(screen.queryByText("danh sách phiếu thu chi")).toBeNull();
    unmount();
    settlement.mockReturnValue({
      data: undefined,
      isPending: false,
      error: new Error("x"),
    } as never);
    show();
    expect(screen.getByText("danh sách phiếu thu chi")).toBeInTheDocument();
  });
});
