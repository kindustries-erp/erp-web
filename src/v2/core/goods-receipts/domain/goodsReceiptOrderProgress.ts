import type { FlowBalance } from "@/v2/shared/api/flowResult";

type Translate = (key: string, options: { count: number }) => string;

/**
 * Câu tiến độ nhận hàng của đơn mua nguồn sau khi ghi sổ hoặc hoàn nhập: đã nhận đủ, hoặc còn mấy dòng.
 * Phiếu không gắn đơn mua (không có số dư) thì không có câu nào.
 */
export const describeOrderProgress = (
  balances: FlowBalance[],
  t: Translate,
): string | undefined => {
  if (balances.length === 0) return undefined;
  const count = balances.filter((line) => line.remaining > 0).length;
  return t(
    `v2.goodsReceipts.orderProgress.${count > 0 ? "remaining" : "full"}`,
    { count },
  );
};
