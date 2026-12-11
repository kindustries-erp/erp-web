import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { GarageCaseDetail } from "../../cases";
import { GarageCaseCompareView } from "./GarageCaseCompareView";

function makeCase(id: string, caseCode: string): GarageCaseDetail {
  return {
    id,
    origin: "NATIVE",
    caseCode,
    externalId: null,
    branchExternalId: null,
    accountKey: "acc-1",
    branchId: "b-1",
    branchName: "Chi nhánh 1",
    licensePlate: "51A-12345",
    chassisNumber: "VIN123",
    vehicleBrandCode: null,
    vehicleBrandName: "Toyota",
    vehicleModelCode: null,
    vehicleModelName: "Camry",
    manufactureYear: 2022,
    customerId: "c-1",
    customerPhone: "84901234567",
    customerCode: "KH01",
    customerName: "Nguyễn Văn A",
    voucherCustomerName: null,
    customerSourceName: null,
    customerSourceCode: null,
    payerCode: null,
    payerName: null,
    status: "IN_PROGRESS",
    kgaraStatusCode: null,
    statusName: "Đang sửa",
    issuedAt: "2026-12-01T08:00:00.000Z",
    receivedAt: "2026-12-01T08:00:00.000Z",
    startedAt: null,
    expectedCompletionAt: null,
    completedAt: null,
    deliveredAt: null,
    totalAmountWithTax: 5_000_000,
    paidAmount: 2_000_000,
    outstandingAmount: 3_000_000,
    revenue: 4_500_000,
    cost: 3_000_000,
    profit: 1_500_000,
    margin: 33.3,
    categoryId: null,
    category: null,
    classification: "Sửa chữa",
    classificationManuallyCleared: false,
    excludeFromReports: false,
    excludeFromDebt: false,
    internalNotes: null,
    requestDescription: null,
    diagnosis: null,
    advisorCode: null,
    advisorName: "Cố vấn Minh",
    assigneeId: null,
    progressStage: null,
    progressPercent: null,
    progressUpdatedAt: null,
    progressUpdatedBy: null,
    externalDeletedAt: null,
    createdAt: "2026-12-01T08:00:00.000Z",
    updatedAt: "2026-12-01T08:00:00.000Z",
    overriddenFields: [],
    sourceValues: {},
    extraData: {},
    generalCommissionAmount: 0,
    unassignedCommissionAmount: 0,
    payableAmount: 3_000_000,
    commissionPaidAmount: 0,
    supplierExcessAmount: 0,
    paidOutAmount: 0,
    remainingPayable: 3_000_000,
    overPaidAmount: 0,
    overCollectedAmount: 0,
    agingDays: null,
    dataWarnings: [],
    vatAmount: 500_000,
    customerReceivableAmount: 3_000_000,
    insurerReceivableAmount: null,
    linkedInvoiceCount: 1,
    linkedInvoiceOutCount: 1,
    linkedInvoiceInCount: 0,
    linkedInvoiceNumbers: ["HD001"],
    ojHasInvoice: null,
    customAttributes: {},
    quoteDetail: null,
    services: [
      {
        id: `${id}-l1`,
        caseId: id,
        lineNumber: 1,
        externalId: null,
        description: null,
        productCode: "SP01",
        productName: "Thay dầu động cơ",
        productTypeCode: null,
        unitName: "Lần",
        quantity: 1,
        unitPrice: 1_000_000,
        amountBeforeTax: 1_000_000,
        taxRate: 10,
        amountWithTax: 1_100_000,
        laborHours: null,
        serviceAmount: null,
        partsAmount: null,
        partsCost: null,
        lineDiscountRate: null,
        lineDiscountAmount: null,
        surchargeAmount: null,
        warehouseCode: null,
        printGroupName: null,
        isInsurance: null,
        insuranceApprovedAmount: null,
        totalCost: null,
        costAllocationType: null,
        externalDeletedAt: null,
        overriddenFields: [],
        sourceValues: {},
        extraData: {},
      },
    ],
  };
}

describe("GarageCaseCompareView", () => {
  it("hiển thị bảng ma trận 4 cột (Chỉ tiêu + 3 phiếu) và ô trống ở cột 3 khi chỉ chọn 2 phiếu", () => {
    render(
      <GarageCaseCompareView
        slots={[
          { caseId: "c1", record: makeCase("c1", "DV-001") },
          { caseId: "c2", record: makeCase("c2", "DV-002") },
        ]}
      />,
    );

    expect(screen.getByTestId("garage-case-compare-grid")).toBeInTheDocument();
    expect(screen.getByText("Chỉ tiêu")).toBeInTheDocument();
    expect(screen.getByText("Biển số")).toBeInTheDocument();
    expect(screen.getByText("Doanh thu")).toBeInTheDocument();
    expect(screen.getByText("DV-001")).toBeInTheDocument();
    expect(screen.getByText("DV-002")).toBeInTheDocument();
    expect(screen.getByTestId("compare-empty-slot-2")).toBeInTheDocument();
    expect(screen.getAllByText("Thay dầu động cơ")).toHaveLength(2);
  });

  it("hiển thị skeleton loading, thông báo lỗi và gọi onOpenDetail khi bấm Mở chi tiết", () => {
    const onOpenDetail = vi.fn();
    render(
      <GarageCaseCompareView
        slots={[
          { caseId: "c1", loading: true },
          { caseId: "c2", error: "Lỗi tải phiếu 2" },
          { caseId: "c3", record: makeCase("c3", "DV-003") },
        ]}
        onOpenDetail={onOpenDetail}
      />,
    );

    expect(screen.getByTestId("compare-loading-slot-0")).toBeInTheDocument();
    expect(screen.getByText("Lỗi tải phiếu 2")).toBeInTheDocument();
    expect(screen.getByText("DV-003")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Mở chi tiết" }));
    expect(onOpenDetail).toHaveBeenCalledWith("c3");
  });
});
