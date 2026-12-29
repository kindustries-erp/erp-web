import type { GarageCashflowStatementSource } from "../drawers/garage-cashflow-drawer/GarageCashflowDrawer.type";
import { flowOf } from "./flowOf";

/** Dòng sao kê mẫu để lập phiếu thu trong story và test. */
export const statementSourceFixture = (
  over: Partial<GarageCashflowStatementSource> = {},
): GarageCashflowStatementSource => ({
  code: "BNK-0001",
  date: "2026-12-20",
  isCash: false,
  bankAccountId: "acc-2",
  senderName: "KHACH MAU A",
  description: "KHACH MAU A chuyen tien sua xe",
  caution: null,
  payerType: "KH",
  partnerName: "Khách mẫu A",
  debt: { caseId: "c1", KH: 7_000_000, BH: 0 },
  create: async () => flowOf({ id: "v1", voucherCode: "PT-1" }) as never,
  ...over,
});
