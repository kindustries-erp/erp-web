import { describe, expect, it } from "vitest";
import {
  GARAGE_VOUCHER_PAYMENT_CONTENTS,
  garageVoucherContentsFor,
} from "./garageCaseVoucherCatalog";
import { garageOtherVoucherScope } from "./garageOtherVoucher.rule";

const receivable = { direction: "RECEIVABLE", partyType: "CUSTOMER" } as const;
const payable = (partyType: string) =>
  ({ direction: "PAYABLE", partyType }) as const;
const payContents = (debts: Parameters<typeof garageOtherVoucherScope>[0]) => {
  const { hiddenContents } = garageOtherVoucherScope(debts);
  return garageVoucherContentsFor("PAYMENT").filter(
    (content) => !hiddenContents.includes(content),
  );
};

describe("garageOtherVoucherScope", () => {
  it("chưa có khoản nào: thu tạm ứng và chi đủ nội dung", () => {
    expect(garageOtherVoucherScope([])).toEqual({
      canReceive: true,
      hiddenContents: [],
    });
    expect(payContents([])).toEqual([...GARAGE_VOUCHER_PAYMENT_CONTENTS]);
  });

  it("đã có khoản phải thu thì không lập phiếu thu", () => {
    expect(garageOtherVoucherScope([receivable]).canReceive).toBe(false);
    expect(garageOtherVoucherScope([payable("SUPPLIER")]).canReceive).toBe(
      true,
    );
  });

  it("đã có khoản thợ ngoài và hoa hồng: chỉ còn nội dung không trừ nợ", () => {
    expect(
      payContents([
        payable("SUPPLIER"),
        payable("COMMISSION_BROKER"),
        payable("COMMISSION_ASSESSOR"),
      ]),
    ).toEqual([
      "4. HHBH",
      "5. HH Bán hàng",
      "6. HH Xưởng",
      "6.3. HH chung",
      "10. Vật tư tiêu hao",
      "12. Chi ngoài phiếu dịch vụ",
    ]);
  });

  it("chỉ có khoản hoa hồng môi giới thì chỉ ẩn mục đó", () => {
    expect(
      garageOtherVoucherScope([payable("COMMISSION_BROKER")]).hiddenContents,
    ).toEqual(["6.1. HH môi giới"]);
  });
});
