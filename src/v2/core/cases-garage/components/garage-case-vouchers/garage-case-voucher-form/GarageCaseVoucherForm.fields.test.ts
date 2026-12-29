import { describe, expect, it } from "vitest";
import { createGarageVoucherDraft } from "../garageCaseVoucherDraft.helper";
import * as fields from "./GarageCaseVoucherForm.fields";

const draft = createGarageVoucherDraft(
  { caseCode: "SC-1", licensePlate: null, customerName: null },
  "RECEIPT",
  "2026-12-01",
);
/** Giá trị và nhãn các mục nội dung thu của một nháp. */
const contentsOf = (change: Partial<typeof draft>) => {
  const field = fields
    .buildGarageVoucherFields({
      t: (key: string) => key.replace("v2.garageCaseVouchers.form.", ""),
      draft: { ...draft, ...change },
      errors: {},
    })
    .find((f) => f.name === "paymentContent");
  return (field?.options ?? []) as { value: string; label: string }[];
};

describe("nội dung phiếu thu", () => {
  it.each([
    ["KH", "1. KH thanh toán"],
    ["BH", "3. BH thanh toán"],
  ] as const)("bên trả %s: một mục Thanh toán, lưu %s", (payerType, stored) => {
    const options = contentsOf({ payerType, paymentContent: stored });
    const payment = options.filter((o) => o.label === "contentLabel.payment");
    expect(payment.map((o) => o.value)).toEqual([stored]);
    expect(options).toHaveLength(5);
  });

  it("đang ở nội dung khác: mục Thanh toán theo bên trả hiện tại", () => {
    const options = contentsOf({
      payerType: "BH",
      paymentContent: "2. Tất toán",
    });
    expect(options.some((o) => o.value === "3. BH thanh toán")).toBe(true);
    expect(options.some((o) => o.value === "1. KH thanh toán")).toBe(false);
  });
});
