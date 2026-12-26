import { describe, expect, it } from "vitest";
import type { OrderErpDetail } from "../../api/orderReceiptApi";
import { toErpOrderPayload } from "../../api/procurementOrdersErpApi";
import {
  isValidReceiptQty,
  lockedInvoiceStatus,
  pendingReceiptLines,
} from "./orderReceipt.helper";

const order = (extra: object = {}) =>
  ({
    supplierInvoiceId: null,
    lines: [
      {
        id: "a",
        lineType: "ASSET",
        itemName: "Máy",
        qtyOrdered: 5,
        qtyFulfilled: 2,
      },
      { id: "c", lineType: "ASSET_COST", qtyOrdered: 1, qtyFulfilled: 0 },
      { id: "s", lineType: "SERVICE", qtyOrdered: 1, qtyFulfilled: 1 },
    ],
    ...extra,
  }) as unknown as OrderErpDetail;

describe("nhận hàng đơn mua chung", () => {
  it("chỉ còn dòng chưa nhận đủ, bỏ chi phí kèm theo", () => {
    expect(pendingReceiptLines(order())).toEqual([
      { id: "a", name: "Máy", isAsset: true, remaining: 3 },
    ]);
  });

  it("tài sản nhận số nguyên, không vượt phần còn lại", () => {
    const [line] = pendingReceiptLines(order());
    expect(isValidReceiptQty(line, 3)).toBe(true);
    expect(isValidReceiptQty(line, 1.5)).toBe(false);
    expect(isValidReceiptQty(line, 4)).toBe(false);
    expect(isValidReceiptQty(line, null)).toBe(false);
  });

  it("khóa tình trạng hóa đơn theo hóa đơn đã gắn hoặc lần nhận còn hiệu lực", () => {
    expect(lockedInvoiceStatus(order())).toBeNull();
    expect(lockedInvoiceStatus(order({ supplierInvoiceId: "i" }))).toBe(
      "PENDING",
    );
    const acceptances = [
      { id: "1", invoiceStatus: "PENDING", isVoided: true },
      { id: "2", invoiceStatus: "NONE", isVoided: false },
    ];
    expect(lockedInvoiceStatus(order({ acceptances }))).toBe("NONE");
  });

  it("bỏ trường API chung không nhận", () => {
    expect(
      toErpOrderPayload({
        branchId: "b",
        branchName: "PQ",
        supplierInvoiceNo: "1",
        supplierInvoiceId: null,
        lines: [],
      }),
    ).toEqual({ branchId: "b", lines: [] });
  });
});
