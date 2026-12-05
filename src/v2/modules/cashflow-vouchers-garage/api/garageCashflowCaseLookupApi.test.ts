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
            customerName: "A",
            totalAmountWithTax: 3000,
            outstandingAmount: 800,
            status: "OPEN",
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
      params: { page: 1, pageSize: 20, search: "sc" },
    });
    expect(found).toEqual([
      {
        id: "c1",
        caseCode: "SC-1",
        licensePlate: "51A",
        customerName: "A",
        revenue: 3000,
        receivableBalance: 800,
      },
      {
        id: "c2",
        caseCode: "SC-2",
        licensePlate: null,
        customerName: null,
        revenue: null,
        receivableBalance: null,
      },
    ]);
  });
});
