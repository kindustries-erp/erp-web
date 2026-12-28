import { describe, expect, it } from "vitest";
import {
  garageVoucherErrorSections,
  garageVoucherNavKeys,
  GarageVoucherNavKey as K,
} from "./GarageCaseVoucherForm.nav";

describe("GarageCaseVoucherForm.nav", () => {
  it("nhóm hiện theo slot, đúng thứ tự", () => {
    expect(garageVoucherNavKeys({})).toEqual([K.INFO, K.PARTNER, K.NOTE]);
    expect(garageVoucherNavKeys({ transfer: true, attachments: true })).toEqual(
      [K.INFO, K.PARTNER, K.ATTACHMENTS, K.NOTE, K.TRANSFER],
    );
  });

  it("nhóm lỗi theo thứ tự hiển thị, bỏ qua ô không lỗi", () => {
    expect(
      garageVoucherErrorSections({
        note: "tooLarge",
        partnerName: "required",
        amount: undefined,
      }),
    ).toEqual([K.PARTNER, K.NOTE]);
    expect(garageVoucherErrorSections({ amount: "required" })).toEqual([
      K.INFO,
    ]);
    expect(garageVoucherErrorSections({})).toEqual([]);
  });
});
