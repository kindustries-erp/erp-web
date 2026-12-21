import type { FlowBalance, FlowResult } from "@/v2/shared/api/flowResult";

/** `FlowResult` giả của lệnh ghi phiếu cho test. */
export const flowOf = <T>(
  data: T,
  balances: FlowBalance[] = [],
): FlowResult<T> => ({
  operation: "garage-voucher.test",
  dryRun: false,
  replayed: false,
  data,
  balances,
  issues: [],
});

/** Khoản nợ giả bị phiếu trừ `adding`. */
export const debtOf = (id: string, adding: number): FlowBalance => ({
  ref: { type: "DEBT_GARAGE", id, code: `PDV-${id}` },
  total: 100,
  used: 0,
  adding,
  remaining: 100 - adding,
});
