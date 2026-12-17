import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { CashflowManagementDetail } from "../../../api/dtos/cashflowManagement.dto";
import { CashflowCompareView } from "./CashflowCompareView";

vi.mock("@/v2/shared/hooks/useV2Translation", () => ({
  useV2Translation: () => ({
    t: (_key: string, fallback?: string) => fallback ?? _key,
  }),
}));

const makeRecord = (id: string, code: string): CashflowManagementDetail =>
  ({
    id,
    voucherCode: code,
    voucherType: "RECEIPT",
    status: "PAID",
    sourceType: "BANK",
    transDate: "2026-12-01",
    transactedAt: "2026-12-01T08:00:00Z",
    amount: 1_500_000,
    signedAmount: 1_500_000,
    creditAmount: 1_500_000,
    debitAmount: 0,
    balance: 10_000_000,
    description: "Thu tiền khách hàng",
    referenceNumber: code,
    seqNo: null,
    stt: 1,
    bankAccountId: "a1",
    cashBookId: null,
    accountName: "TCB 1903",
    bankCode: "TCB",
    accountNumber: "1903",
    branchId: "b1",
    branchIds: ["b1"],
    partnerId: "p1",
    partnerName: "Khách A",
    correspondentName: null,
    correspondentAccount: null,
    correspondentBank: null,
    categoryId: null,
    cashflowClassification: null,
    cashflowPurpose: null,
    paymentMethod: null,
    note: null,
    source: "IMPORT",
    importBatchId: null,
    createdAt: "2026-12-01T08:00:00Z",
    linkedInvoices: [],
    linkedGarageVouchers: [],
  }) as CashflowManagementDetail;

describe("CashflowCompareView", () => {
  it("hiển thị tối đa 3 cột so sánh và slot trống khi mới chọn 2 phiếu", () => {
    render(
      <CashflowCompareView
        slots={[
          { id: "c1", record: makeRecord("c1", "FT-001") },
          { id: "c2", record: makeRecord("c2", "FT-002") },
        ]}
      />,
    );
    expect(screen.getByTestId("cashflow-compare-grid")).toBeInTheDocument();
    expect(
      screen.getByTestId("compare-cashflow-column-c1"),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("compare-cashflow-column-c2"),
    ).toBeInTheDocument();
    expect(screen.getByTestId("compare-empty-slot-2")).toBeInTheDocument();
  });

  it("hiển thị trạng thái đang tải cho slot đang pending", () => {
    render(<CashflowCompareView slots={[{ id: "c1", loading: true }]} />);
    expect(screen.getByTestId("compare-loading-slot-0")).toBeInTheDocument();
  });
});
