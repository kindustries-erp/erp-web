import type { NetoffAllocationItem, NetoffLineInput } from "@/v2/core/netoff";

export interface CashTransferPlan {
  /** Cấn vào hóa đơn thay thế; `targetId` là id dòng tiền */
  lines: NetoffLineInput[];
  /** Khoản cấn trừ ở hóa đơn cũ cần gỡ */
  reversalIds: string[];
  /** Tổng tiền gỡ khỏi hóa đơn cũ */
  released: number;
  /** Phần cấn vào hóa đơn mới */
  applied: number;
  /** Phần trở về dòng tiền vì hóa đơn mới không còn đủ chỗ */
  returned: number;
  /** Nằm ở khoản người dùng không gỡ được, giữ nguyên ở hóa đơn cũ */
  locked: number;
}

/** Cộng theo xu để không lệch số lẻ. */
const cents = (value: number) => Math.round(value * 100);

/**
 * Chuyển các khoản đã cấn từ hóa đơn bị thay thế sang hóa đơn thay thế, theo thứ tự đã cấn, tới khi hết số
 * còn lại của hóa đơn mới. Nhiều khoản của cùng một dòng tiền gộp thành một dòng.
 */
export function planCashTransfer(
  items: NetoffAllocationItem[],
  remaining: number,
): CashTransferPlan {
  const movable = items.filter((item) => !item.readOnly);
  const bySource = new Map<string, number>();
  let room = Math.max(0, cents(remaining));
  let released = 0;
  let applied = 0;
  for (const item of movable) {
    const amount = cents(item.amount);
    const take = Math.min(amount, room);
    released += amount;
    applied += take;
    room -= take;
    if (take > 0)
      bySource.set(item.targetId, (bySource.get(item.targetId) ?? 0) + take);
  }
  return {
    lines: [...bySource].map(([targetId, amount]) => ({
      targetId,
      amount: amount / 100,
    })),
    reversalIds: movable.map((item) => item.id),
    released: released / 100,
    applied: applied / 100,
    returned: (released - applied) / 100,
    locked:
      items.reduce(
        (sum, item) => (item.readOnly ? sum + cents(item.amount) : sum),
        0,
      ) / 100,
  };
}
