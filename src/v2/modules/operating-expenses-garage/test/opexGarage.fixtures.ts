import {
  OpexCostGroup,
  OpexSource,
  type OperatingExpenseRecord,
} from "@/v2/core/operating-expenses";

export const opexRow = (
  over: Partial<OperatingExpenseRecord> = {},
): OperatingExpenseRecord => ({
  id: "opex-1",
  extraData: {},
  periodYear: 2026,
  periodMonth: 11,
  period: "11/2026",
  periodStart: "2026-11-01",
  categoryKey: "NHAN_SU",
  categoryName: "Lương tháng 11",
  costGroup: OpexCostGroup.OPEX,
  amount: "15000000.00",
  ojAmount: "0.00",
  note: null,
  recurrenceType: null,
  source: OpexSource.NATIVE,
  sourceCashflowVoucherId: null,
  isReadOnly: false,
  branchIds: ["b-pq"],
  branches: [{ id: "b-pq", code: "PQ", name: "Phú Quốc" }],
  createdAt: "2026-11-01T00:00:00Z",
  updatedAt: "2026-11-01T00:00:00Z",
  ...over,
});
