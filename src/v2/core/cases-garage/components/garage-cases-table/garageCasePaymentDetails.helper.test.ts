import { describe, expect, it } from "vitest";
import type { GarageCaseSettlementDetail } from "../../cases";
import { filterGarageCaseSettlements } from "./garageCasePaymentDetails.helper";

const row = (
  id: string,
  settlementType: "RECEIPT" | "PAYMENT",
  payerType: string,
) => ({ id, settlementType, payerType }) as GarageCaseSettlementDetail;

const items = [
  row("kh", "RECEIPT", "KH"),
  row("bh", "RECEIPT", "BH"),
  row("chi", "PAYMENT", ""),
];
const ids = (scope: Parameters<typeof filterGarageCaseSettlements>[1]) =>
  filterGarageCaseSettlements(items, scope).map((i) => i.id);

describe("filterGarageCaseSettlements", () => {
  it("KH, BH tách theo người nộp; tổng phải thu lấy mọi khoản thu; phải trả lấy khoản chi", () => {
    expect(ids("customer")).toEqual(["kh"]);
    expect(ids("insurer")).toEqual(["bh"]);
    expect(ids("receivable")).toEqual(["kh", "bh"]);
    expect(ids("payable")).toEqual(["chi"]);
  });
});
