import { describe, expect, it } from "vitest";

import {
  emptyGarageCustomerForm,
  GarageCustomerType,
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
      customerType: GarageCustomerType.INDIVIDUAL,
      identityNumber: null,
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

  it("cá nhân: CCCD không bắt buộc, có nhập thì đủ 12 số", () => {
    const base = {
      ...emptyGarageCustomerForm(),
      name: "An",
      phoneLocal: "912345678",
    };
    expect(validateGarageCustomerForm(base)).toEqual({});
    expect(
      validateGarageCustomerForm({ ...base, identityNumber: "12345" }),
    ).toEqual({ identityNumber: GarageCustomerFormError.IDENTITY_INVALID });
    expect(
      validateGarageCustomerForm({ ...base, identityNumber: "001090012345" }),
    ).toEqual({});
  });

  it("cá nhân: MST không bắt buộc, có nhập thì kiểm định dạng như công ty", () => {
    const base = {
      ...emptyGarageCustomerForm(),
      name: "An",
      phoneLocal: "912345678",
    };
    expect(
      validateGarageCustomerForm({ ...base, taxCode: "0312345678" }),
    ).toEqual({});
    expect(validateGarageCustomerForm({ ...base, taxCode: "sai" })).toEqual({
      taxCode: GarageCustomerFormError.TAX_CODE_INVALID,
    });
  });

  it("công ty: MST 10 số hoặc 10-3 số; bỏ qua CCCD", () => {
    const base = {
      ...emptyGarageCustomerForm(),
      customerType: GarageCustomerType.COMPANY,
      name: "Công ty A",
      phoneLocal: "912345678",
      identityNumber: "sai",
    };
    expect(validateGarageCustomerForm(base)).toEqual({});
    expect(
      validateGarageCustomerForm({ ...base, taxCode: "0312345678" }),
    ).toEqual({});
    expect(
      validateGarageCustomerForm({ ...base, taxCode: "0312345678-001" }),
    ).toEqual({});
    expect(validateGarageCustomerForm({ ...base, taxCode: "03123" })).toEqual({
      taxCode: GarageCustomerFormError.TAX_CODE_INVALID,
    });
  });

  it("đổi loại khách tính là có thay đổi", () => {
    const form = emptyGarageCustomerForm();
    expect(
      isGarageCustomerFormDirty(form, {
        ...form,
        customerType: GarageCustomerType.COMPANY,
      }),
    ).toBe(true);
  });
});
