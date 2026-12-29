import { describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { garageCashflowCaseLookupApi } from "./garageCashflowCaseLookupApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn() },
  V2_API_BASE_URL: "",
}));

describe("garageCashflowCaseLookupApi", () => {
  it("tìm theo từ khóa, trả doanh thu và còn phải thu của phiếu DV", async () => {
    vi.mocked(v2HttpClient.get).mockResolvedValue({
      data: {
        items: [
          {
            id: "c1",
            caseCode: "SC-1",
            licensePlate: "51A",
            customerCode: "KH01",
            customerName: "A",
            totalAmountWithTax: 3000,
            outstandingAmount: 800,
            status: "QUOTED",
            statusName: "Báo giá",
          },
          {
            id: "c2",
            caseCode: "SC-2",
            licensePlate: null,
            customerName: null,
          },
        ],
      },
    });
    const found = await garageCashflowCaseLookupApi.search("  sc ");
    expect(v2HttpClient.get).toHaveBeenCalledWith("/api/v2/cases-garage", {
      params: {
        page: 1,
        pageSize: 20,
        search: "sc",
        column_operators: JSON.stringify({
          statusName: { operator: "not_equals", value: "Phiếu hủy" },
        }),
      },
    });
    expect(found).toEqual([
      {
        id: "c1",
        caseCode: "SC-1",
        status: "QUOTED",
        statusName: "Báo giá",
        licensePlate: "51A",
        customerCode: "KH01",
        customerName: "A",
        revenue: 3000,
        receivableBalance: 800,
        cost: null,
        payableAmount: null,
        remainingPayable: null,
        customerReceivable: null,
        insurerReceivable: null,
        hasInvoice: false,
      },
      {
        id: "c2",
        caseCode: "SC-2",
        status: null,
        statusName: null,
        licensePlate: null,
        customerCode: null,
        customerName: null,
        revenue: null,
        receivableBalance: null,
        cost: null,
        payableAmount: null,
        remainingPayable: null,
        customerReceivable: null,
        insurerReceivable: null,
        hasInvoice: false,
      },
    ]);
  });

  it("map chi phí, phải trả và phải thu khách/bảo hiểm của phiếu DV", async () => {
    vi.mocked(v2HttpClient.get).mockResolvedValue({
      data: {
        items: [
          {
            id: "c3",
            caseCode: "SC-3",
            licensePlate: "29B",
            customerName: "B",
            totalAmountWithTax: 5000,
            outstandingAmount: 2000,
            cost: 3500,
            payableAmount: 3200,
            remainingPayable: 1200,
            customerReceivableAmount: 1000,
            insurerReceivableAmount: 4000,
            linkedInvoiceCount: 1,
          },
        ],
      },
    });
    const [found] = await garageCashflowCaseLookupApi.search("sc-3");
    expect(found).toMatchObject({
      cost: 3500,
      payableAmount: 3200,
      remainingPayable: 1200,
      customerReceivable: 1000,
      insurerReceivable: 4000,
      hasInvoice: true,
    });
  });
});
