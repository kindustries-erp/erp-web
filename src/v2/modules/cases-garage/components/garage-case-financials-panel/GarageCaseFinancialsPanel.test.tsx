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
  GarageCaseVouchersPanel: ({
    settledVoucherIds,
    scope,
  }: {
    settledVoucherIds?: Set<string>;
    scope?: { canReceive: boolean };
  }) => (
    <>
      <p>{`phiếu khác: ${settledVoucherIds ? [...settledVoucherIds] : "tất cả"}`}</p>
      <p>{`thu ở đây: ${scope ? scope.canReceive : "như cũ"}`}</p>
    </>
  ),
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
  it("có quyền xem công nợ: danh sách khoản, phiếu khác bỏ phiếu đã hiện", () => {
    vi.mocked(useV2HasPermission).mockReturnValue(true);
    show();
    expect(settlement).toHaveBeenCalledWith("c1", true);
    expect(screen.getByText("danh sách khoản")).toBeInTheDocument();
    expect(screen.getByText("phiếu khác: v-12")).toBeInTheDocument();
    expect(screen.getByText("thu ở đây: false")).toBeInTheDocument();
  });

  it("không có quyền: không gọi API khoản, vẫn thấy tổng và mọi phiếu", () => {
    vi.mocked(useV2HasPermission).mockReturnValue(false);
    settlement.mockReturnValue({ data: undefined, isPending: true } as never);
    show();
    expect(settlement).toHaveBeenCalledWith("c1", false);
    expect(screen.queryByText("danh sách khoản")).toBeNull();
    expect(screen.getByTestId("garage-case-receivables")).toHaveTextContent(
      "10.000.000",
    );
    expect(screen.getByText("phiếu khác: tất cả")).toBeInTheDocument();
    expect(screen.getByText("thu ở đây: như cũ")).toBeInTheDocument();
  });

  it("đang tải khoản thì chưa liệt kê phiếu khác", () => {
    vi.mocked(useV2HasPermission).mockReturnValue(true);
    settlement.mockReturnValue({ data: undefined, isPending: true } as never);
    show();
    expect(screen.queryByText(/phiếu khác/)).toBeNull();
  });
});
