import { describe, expect, it } from "vitest";
import { createGarageVoucherDraft } from "../garageCaseVoucherDraft.helper";
import {
  garageVoucherErrorSections,
  garageVoucherSectionLabelKey,
  GarageVoucherNavKey,
} from "./GarageCaseVoucherForm.nav";
import { garageVoucherSectionStates } from "./GarageCaseVoucherForm.status";

const context = { caseCode: "SC-1", licensePlate: "30A-1" };
const draft = {
  ...createGarageVoucherDraft(context, "RECEIPT", "2026-12-01"),
  amount: 100000,
};

describe("GarageCaseVoucherForm: chỗ đặt Bên trả + Đối tượng", () => {
  it("nhãn, lỗi và trạng thái mục lục theo chỗ đặt", () => {
    expect(
      garageVoucherSectionLabelKey(GarageVoucherNavKey.PARTNER, "transfer"),
    ).toBe("vehicle");
    expect(
      garageVoucherSectionLabelKey(GarageVoucherNavKey.TRANSFER, "transfer"),
    ).toBe("partnerTransfer");
    expect(garageVoucherSectionLabelKey(GarageVoucherNavKey.PARTNER)).toBe(
      "partner",
    );
    const errors = { partnerName: "MAX_LENGTH" } as never;
    expect(garageVoucherErrorSections(errors, "transfer")).toEqual([
      GarageVoucherNavKey.TRANSFER,
    ]);
    expect(garageVoucherErrorSections(errors)).toEqual([
      GarageVoucherNavKey.PARTNER,
    ]);
    const named = { ...draft, partnerName: "Anh Minh", licensePlate: "" };
    const states = (placement?: "partner" | "transfer") =>
      garageVoucherSectionStates({
        draft: named,
        errors: {},
        partnerPlacement: placement,
      })[GarageVoucherNavKey.PARTNER].status;
    expect(states("transfer")).toBe("empty");
    expect(states()).toBe("complete");
  });
});
