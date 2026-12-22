import type { FlowBalance } from "@/v2/shared/api/flowResult";

/** Khoản nợ có số đã trừ thay đổi sau lệnh; phiếu dự kiến, phiếu chờ duyệt không đụng khoản nào. */
export const changedVoucherBalances = (
  balances: FlowBalance[],
): FlowBalance[] => balances.filter((balance) => balance.adding !== 0);
