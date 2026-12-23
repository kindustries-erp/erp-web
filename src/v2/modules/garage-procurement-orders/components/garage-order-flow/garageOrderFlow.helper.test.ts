import { describe, expect, it } from "vitest";

import { formatVnd, pendingAcceptItems } from "./garageOrderFlow.helper";

const line = (
  id: string,
  lineType: "GOODS" | "SERVICE" | "EXPENSE",
  qtyOrdered: number,
  qtyFulfilled: number,
) => ({ id, lineType, qtyOrdered, qtyFulfilled });

describe("pendingAcceptItems", () => {
  it("chỉ lấy dòng dùng ngay và dịch vụ còn chưa nhận đủ", () => {
    const items = pendingAcceptItems({
      lines: [
        line("a", "GOODS", 5, 0),
        line("b", "EXPENSE", 4, 1),
        line("c", "SERVICE", 2, 2),
        line("d", "SERVICE", 1, 0),
      ],
    });
    expect(items).toEqual([
      { orderLineId: "b", qty: 3 },
      { orderLineId: "d", qty: 1 },
    ]);
  });

  it("đơn chỉ có hàng nhập kho thì không có gì để xác nhận", () => {
    expect(pendingAcceptItems({ lines: [line("a", "GOODS", 5, 0)] })).toEqual(
      [],
    );
  });
});

describe("formatVnd", () => {
  it("định dạng số nguyên kiểu Việt Nam", () => {
    expect(formatVnd(1000000)).toBe("1.000.000");
  });
});
