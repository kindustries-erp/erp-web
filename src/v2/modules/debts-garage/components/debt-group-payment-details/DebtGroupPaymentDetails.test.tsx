import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useV2GlobalDocumentDrawerStore } from "@/v2/shared/stores/useV2GlobalDocumentDrawerStore";
import { DebtGroupPaymentDetails } from "./DebtGroupPaymentDetails";

const query = vi.hoisted(() => vi.fn());
vi.mock("../../api/queries/useDebtsGarageQueries", () => ({
  useDebtGroupAllocationsQuery: query,
}));

const allocation = {
  allocationId: "a1",
  voucherId: "v1",
  voucherCode: "PT-GARA-261215-002",
  sourceType: "CASHFLOW_VOUCHER",
  transDate: "2026-12-15",
  amount: 2_000_000,
  paymentMethod: "Chuyển khoản",
  partnerName: "Sáng",
  caseId: "c1",
  caseCode: "VV-20261215-001",
  licensePlate: "51H20869",
};

describe("DebtGroupPaymentDetails", () => {
  const openGlobalDocument = vi.fn(() => true);
  beforeEach(() => {
    openGlobalDocument.mockClear();
    useV2GlobalDocumentDrawerStore.setState({ openGlobalDocument });
  });

  it("gọi API đúng nhóm và bên; bấm phiếu mở drawer phiếu thu chi", () => {
    query.mockReturnValue({
      data: [
        allocation,
        { ...allocation, allocationId: "a2", voucherId: null, voucherCode: "" },
      ],
      isLoading: false,
      isError: false,
    });
    render(
      <DebtGroupPaymentDetails
        direction="RECEIVABLE"
        groupBy="vehicle"
        groupKey="51H20869"
        party="customer"
      />,
    );
    expect(query).toHaveBeenCalledWith(
      "RECEIVABLE",
      "vehicle",
      "51H20869",
      "customer",
    );
    fireEvent.click(screen.getByText("PT-GARA-261215-002"));
    expect(openGlobalDocument).toHaveBeenCalledWith({
      docType: "cashflow_voucher",
      recordId: "v1",
    });
    expect(screen.getByText("Phân bổ không có phiếu")).toBeInTheDocument();
  });

  it("có caseId thì chỉ hiện phiếu phân bổ vào phiếu DV đó", () => {
    query.mockReturnValue({
      data: [
        allocation,
        {
          ...allocation,
          allocationId: "a3",
          caseId: "c2",
          voucherCode: "PT-KHAC",
        },
      ],
      isLoading: false,
      isError: false,
    });
    render(
      <DebtGroupPaymentDetails
        direction="RECEIVABLE"
        groupBy="vehicle"
        groupKey="51H20869"
        party="customer"
        caseId="c1"
      />,
    );
    expect(screen.getByText("PT-GARA-261215-002")).toBeInTheDocument();
    expect(screen.queryByText("PT-KHAC")).toBeNull();
  });
});
