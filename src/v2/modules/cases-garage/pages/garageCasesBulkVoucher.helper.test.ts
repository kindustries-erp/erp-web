import { describe, expect, it } from "vitest";
import type { GarageCaseListItem } from "@/v2/core/cases-garage";
import { GarageCashflowDrawerMode } from "@/v2/modules/cashflow-vouchers-garage";
import {
  buildGarageCasesBulkVoucher,
  garageCaseVoucherAmount,
} from "./garageCasesBulkVoucher.helper";

const row = (patch: Partial<GarageCaseListItem>): GarageCaseListItem =>
  ({
    id: "c1",
    caseCode: "PSC-1",
    licensePlate: "30A12345",
    customerCode: "KH1",
    customerName: "Khách A",
    totalAmountWithTax: 10_000,
    outstandingAmount: 4_000,
    customerOutstandingAmount: null,
    cost: 6_000,
    payableAmount: 5_000,
    remainingPayable: 2_000,
    customerReceivableAmount: 10_000,
    insurerReceivableAmount: 0,
    ...patch,
  }) as GarageCaseListItem;

describe("garageCaseVoucherAmount", () => {
  it("thu: ưu tiên phần khách còn nợ, không có thì còn phải thu cả phiếu", () => {
    expect(garageCaseVoucherAmount("RECEIPT", row({}))).toBe(4_000);
    expect(
      garageCaseVoucherAmount(
        "RECEIPT",
        row({ customerOutstandingAmount: 1_500 }),
      ),
    ).toBe(1_500);
  });

  it("thu: khách đã trả dư, bảo hiểm còn nợ thì điền đúng phần bảo hiểm", () => {
    expect(
      garageCaseVoucherAmount(
        "RECEIPT",
        row({ customerOutstandingAmount: 0, outstandingAmount: 2_160 }),
      ),
    ).toBe(2_160);
  });

  it("chi: còn phải trả", () => {
    expect(garageCaseVoucherAmount("PAYMENT", row({}))).toBe(2_000);
  });
});

describe("buildGarageCasesBulkVoucher", () => {
  it("mỗi phiếu một dòng cấn trừ, số tiền phiếu là tổng", () => {
    const { state, skippedCodes } = buildGarageCasesBulkVoucher("RECEIPT", [
      row({}),
      row({ id: "c2", caseCode: "PSC-2", outstandingAmount: 6_000 }),
    ]);
    expect(skippedCodes).toEqual([]);
    expect(state).toMatchObject({
      mode: GarageCashflowDrawerMode.CREATE,
      voucherType: "RECEIPT",
      preset: { amount: 10_000 },
    });
    expect(state?.preset?.cases).toEqual([
      expect.objectContaining({
        amount: 4_000,
        option: expect.objectContaining({ id: "c1", receivableBalance: 4_000 }),
      }),
      expect.objectContaining({
        amount: 6_000,
        option: expect.objectContaining({ id: "c2" }),
      }),
    ]);
  });

  it("bỏ phiếu đã hết nợ, giữ phiếu chưa có số liệu với số tiền trống", () => {
    const { state, skippedCodes } = buildGarageCasesBulkVoucher("PAYMENT", [
      row({ remainingPayable: 0 }),
      row({ id: "c2", caseCode: "PSC-2", remainingPayable: null }),
      row({ id: "c3", caseCode: "PSC-3", remainingPayable: 700 }),
    ]);
    expect(skippedCodes).toEqual(["PSC-1"]);
    expect(state?.preset?.cases?.map((c) => c.amount)).toEqual([null, 700]);
    expect(state?.preset?.amount).toBe(700);
    // Phiếu chi không mang còn phải thu.
    expect(state?.preset?.cases?.[0].option.receivableBalance).toBeNull();
  });

  it("mọi phiếu đã hết nợ thì không mở drawer", () => {
    const { state, skippedCodes } = buildGarageCasesBulkVoucher("RECEIPT", [
      row({ outstandingAmount: 0 }),
    ]);
    expect(state).toBeNull();
    expect(skippedCodes).toEqual(["PSC-1"]);
  });
});
