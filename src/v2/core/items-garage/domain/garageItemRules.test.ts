import { describe, expect, it } from "vitest";
import { emptyGarageItemForm } from "./garageItem";
import {
  isGarageItemFormDirty,
  REQUIRED_GARAGE_ITEM_FIELDS,
  validateGarageItemForm,
} from "./garageItemRules";

describe("validateGarageItemForm", () => {
  it("báo trường bắt buộc đầu tiên đang trống", () => {
    expect(validateGarageItemForm(emptyGarageItemForm())).toBe(
      REQUIRED_GARAGE_ITEM_FIELDS[0],
    );
  });

  it("đủ mã và tên thì hợp lệ, đơn giá không bắt buộc", () => {
    const form = { ...emptyGarageItemForm(), itemCode: "x", itemName: "x" };
    expect(validateGarageItemForm(form)).toBeNull();
  });
});

describe("isGarageItemFormDirty", () => {
  it("nhận ra thay đổi so với bản đầu, kể cả đơn giá", () => {
    const initial = emptyGarageItemForm();
    expect(isGarageItemFormDirty({ ...initial }, initial)).toBe(false);
    expect(isGarageItemFormDirty({ ...initial, itemCode: "x" }, initial)).toBe(
      true,
    );
    expect(
      isGarageItemFormDirty({ ...initial, unitPrice: 1000 }, initial),
    ).toBe(true);
  });
});
