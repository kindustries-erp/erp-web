import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useV2GlobalDocumentDrawerStore } from "@/v2/shared/stores/useV2GlobalDocumentDrawerStore";
import { GarageCasePaymentDetails } from "./GarageCasePaymentDetails";

const query = vi.hoisted(() => vi.fn());
vi.mock("../../api/queries/useCaseDetailQueries", () => ({
  useCaseSettlementsQuery: query,
}));

const settlement = (over: Record<string, unknown>) => ({
  id: "s1",
  settlementType: "RECEIPT",
  payerType: "KH",
  amount: 2_000_000,
  transDate: "2026-12-15",
  partnerName: "Sáng",
  paymentMethod: "Chuyển khoản",
  receiptNumber: "PT-GARA-261215-002",
  cashflowVoucherId: "v1",
  ...over,
});

describe("GarageCasePaymentDetails", () => {
  const openGlobalDocument = vi.fn(() => true);
  beforeEach(() => {
    openGlobalDocument.mockClear();
    useV2GlobalDocumentDrawerStore.setState({ openGlobalDocument });
    query.mockReturnValue({
      data: {
        items: [
          settlement({}),
          settlement({ id: "s2", payerType: "BH", receiptNumber: "PT-BH" }),
        ],
      },
      isLoading: false,
      isError: false,
    });
  });

  it("ô KH chỉ hiện phiếu khách nộp; bấm phiếu mở drawer phiếu thu chi", () => {
    render(<GarageCasePaymentDetails caseId="c1" scope="customer" />);
    expect(query).toHaveBeenCalledWith("c1");
    expect(screen.queryByText("PT-BH")).toBeNull();
    fireEvent.click(screen.getByText("PT-GARA-261215-002"));
    expect(openGlobalDocument).toHaveBeenCalledWith({
      docType: "cashflow_voucher",
      recordId: "v1",
    });
  });

  it("ô tổng phải thu hiện mọi khoản thu", () => {
    render(<GarageCasePaymentDetails caseId="c1" scope="receivable" />);
    expect(screen.getByText("PT-BH")).toBeInTheDocument();
    expect(screen.getByText("Cộng 2 phiếu")).toBeInTheDocument();
  });
});
