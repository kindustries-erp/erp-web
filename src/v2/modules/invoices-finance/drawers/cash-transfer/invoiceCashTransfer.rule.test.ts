import { describe, expect, it } from "vitest";
import type { NetoffAllocationItem } from "@/v2/core/netoff";
import { planCashTransfer } from "./invoiceCashTransfer.rule";

const item = (
  id: string,
  targetId: string,
  amount: number,
  readOnly = false,
): NetoffAllocationItem => ({
  id,
  targetId,
  code: targetId,
  issueDate: null,
  partnerName: null,
  totalAmount: amount,
  invoiceRemaining: 0,
  amount,
  origin: "NATIVE",
  readOnly,
});

describe("planCashTransfer", () => {
  it("HĐ mới lớn hơn: chuyển hết, gộp khoản cùng dòng tiền", () => {
    expect(
      planCashTransfer(
        [item("a", "v1", 100.1), item("b", "v1", 0.2), item("c", "v2", 50)],
        1_000,
      ),
    ).toMatchObject({
      lines: [
        { targetId: "v1", amount: 100.3 },
        { targetId: "v2", amount: 50 },
      ],
      reversalIds: ["a", "b", "c"],
      applied: 150.3,
      returned: 0,
    });
  });

  it("HĐ mới nhỏ hơn: phần vượt trở về dòng tiền, tổng không đổi", () => {
    const plan = planCashTransfer(
      [item("a", "v1", 100), item("b", "v2", 50)],
      80,
    );
    expect(plan.lines).toEqual([{ targetId: "v1", amount: 80 }]);
    expect(plan.applied + plan.returned).toBe(plan.released);
    expect(plan.returned).toBe(70);
  });

  it("khoản không gỡ được thì giữ ở HĐ cũ", () => {
    expect(
      planCashTransfer([item("a", "v1", 100, true), item("b", "v2", 5)], 999),
    ).toMatchObject({ reversalIds: ["b"], released: 5, locked: 100 });
  });

  it("HĐ mới đã đủ tiền thì không có dòng nào để cấn", () => {
    expect(planCashTransfer([item("a", "v1", 100)], 0).lines).toEqual([]);
  });
});
