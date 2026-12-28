import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { createDebtDiagnosisReceipt } from "./debtDiagnosisApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { request: vi.fn(), post: vi.fn(), delete: vi.fn() },
}));

describe("createDebtDiagnosisReceipt", () => {
  beforeEach(() => vi.clearAllMocks());

  it("gửi kèm Idempotency-Key, bên trả theo payerType, không gửi tiền và ngày", async () => {
    const result = { data: { id: "v1", voucherCode: "PT-1" } };
    vi.mocked(v2HttpClient.request).mockResolvedValue({ data: result });
    await expect(
      createDebtDiagnosisReceipt("l1", {
        voucherType: "RECEIPT",
        amount: 5,
        transDate: "2026-12-20",
        paymentMethod: "Chuyển khoản",
        licensePlate: "30A12345",
        payerType: "BH",
        partnerName: "Bảo hiểm A",
        paymentContent: "3. BH thanh toán",
        qrCompanyAccountId: "acc-2",
        caseSplits: [{ caseId: "c1", amount: 5 }],
      }),
    ).resolves.toEqual(result);
    expect(v2HttpClient.request).toHaveBeenCalledWith(
      expect.objectContaining({
        url: "/api/v2/debt-diagnosis-garage/receipts",
        method: "POST",
        data: {
          managementId: "l1",
          party: "INSURER",
          partnerName: "Bảo hiểm A",
          paymentContent: "3. BH thanh toán",
          qrCompanyAccountId: "acc-2",
          caseSplits: [{ caseId: "c1", amount: 5 }],
        },
        headers: { "Idempotency-Key": expect.any(String) },
      }),
    );
  });
});
