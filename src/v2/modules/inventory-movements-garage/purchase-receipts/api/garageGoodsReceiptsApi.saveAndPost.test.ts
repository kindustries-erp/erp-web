import { beforeEach, describe, expect, it, vi } from "vitest";

const http = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({ v2HttpClient: http }));

import { emptyGoodsReceiptForm } from "@/v2/core/goods-receipts";
import { garageGoodsReceiptsV2Api as api } from "./garageGoodsReceiptsApi";

const BASE = "/api/v2/garage-goods-receipts";
const balance = {
  ref: { type: "PROCUREMENT_ORDER_LINE_GARAGE", id: "l1", code: "PO-1 - A" },
  total: 5,
  used: 0,
  adding: 2,
  remaining: 3,
};

describe("garageGoodsReceiptsV2Api: lệnh ghi sổ và hoàn nhập", () => {
  beforeEach(() => {
    http.request.mockReset().mockResolvedValue({
      data: {
        operation: "garage-receipt.post",
        dryRun: false,
        replayed: false,
        data: {
          id: "r1",
          receiptNo: "GGR-1",
          receiptDate: "2026-11-11",
          status: "POSTED",
          garageProcurementOrderId: "po1",
        },
        balances: [balance],
        issues: [],
      },
    });
  });

  it.each([
    [
      "tạo mới rồi nhập kho",
      () => api.saveAndPost(null, emptyGoodsReceiptForm()),
      "POST",
      "/save-and-post",
    ],
    [
      "sửa nháp rồi nhập kho",
      () => api.saveAndPost("r1", emptyGoodsReceiptForm()),
      "PATCH",
      "/r1/save-and-post",
    ],
    ["nhập kho", () => api.post("r1"), "POST", "/r1/post"],
    ["hoàn nhập", () => api.cancel("r1"), "POST", "/r1/cancel"],
  ])(
    "%s: một request có khóa chống ghi trùng",
    async (_, run, method, path) => {
      const result = await run();

      expect(http.request).toHaveBeenCalledTimes(1);
      const sent = http.request.mock.calls[0][0];
      expect(sent).toMatchObject({ method, url: `${BASE}${path}` });
      expect(sent.headers["Idempotency-Key"]).toBeTruthy();
      expect(result.data).toMatchObject({
        status: "POSTED",
        sourceOrderId: "po1",
      });
      expect(result.balances).toEqual([balance]);
    },
  );

  it("save-and-post gửi nội dung phiếu trong body", async () => {
    await api.saveAndPost(null, {
      ...emptyGoodsReceiptForm(),
      sourceOrderId: "po1",
    });
    expect(http.request.mock.calls[0][0].data).toMatchObject({
      garageProcurementOrderId: "po1",
      lines: expect.any(Array),
    });
  });
});
