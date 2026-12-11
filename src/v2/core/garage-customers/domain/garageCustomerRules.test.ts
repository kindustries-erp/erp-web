import { describe, expect, it } from "vitest";

import {
  emptyGarageCustomerForm,
  toGarageCustomerForm,
} from "./garageCustomer";
import {
  GarageCustomerFormError,
  isGarageCustomerFormDirty,
  validateGarageCustomerForm,
} from "./garageCustomerRules";

describe("garageCustomerRules", () => {
  it("bắt buộc tên và đủ 9 số SĐT", () => {
    expect(validateGarageCustomerForm(emptyGarageCustomerForm())).toEqual({
      name: GarageCustomerFormError.NAME_REQUIRED,
      phone: GarageCustomerFormError.PHONE_INVALID,
    });
    expect(
      validateGarageCustomerForm({
        ...emptyGarageCustomerForm(),
        name: "An",
        phoneLocal: "912345678",
      }),
    ).toEqual({});
  });

  it("toGarageCustomerForm tách 9 số thuê bao từ SĐT 84…", () => {
    const form = toGarageCustomerForm({
      id: "g1",
      code: "KHG-0001",
      name: "An",
      phone: "84912345678",
      email: null,
      address: null,
      birthDate: null,
      taxCode: null,
      notes: null,
      createdAt: null,
      updatedAt: null,
    });
    expect(form.phoneLocal).toBe("912345678");
    expect(isGarageCustomerFormDirty(form, { ...form, name: " An " })).toBe(
      false,
    );
    expect(isGarageCustomerFormDirty(form, { ...form, name: "Bình" })).toBe(
      true,
    );
  });
});
