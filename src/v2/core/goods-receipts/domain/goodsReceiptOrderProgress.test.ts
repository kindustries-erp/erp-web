import { describe, expect, it } from "vitest";
import { describeOrderProgress } from "./goodsReceiptOrderProgress";

const line = (id: string, remaining: number) => ({
  ref: { type: "PO_LINE", id, code: `PO-1 - ${id}` },
  total: 5,
  used: 0,
  adding: 5 - remaining,
  remaining,
});
const t = (key: string, { count }: { count: number }) =>
  `${key.split(".").pop()}:${count}`;

describe("describeOrderProgress", () => {
  it("đếm số dòng còn thiếu hàng", () => {
    const lines = [line("a", 2), line("b", 0), line("c", 0.5)];
    expect(describeOrderProgress(lines, t)).toBe("remaining:2");
  });

  it("mọi dòng đã nhận đủ", () => {
    expect(describeOrderProgress([line("a", 0)], t)).toBe("full:0");
  });

  it("phiếu không gắn đơn mua thì không có câu nào", () => {
    expect(describeOrderProgress([], t)).toBeUndefined();
  });
});
