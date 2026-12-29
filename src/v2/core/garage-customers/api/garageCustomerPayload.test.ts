import { describe, expect, it } from "vitest";
import {
  emptyGarageCustomerForm,
  GarageCustomerType,
} from "../domain/garageCustomer";
import { toGarageCustomerPayload } from "./garageCustomersApi";

const base = {
  ...emptyGarageCustomerForm(),
  name: " An ",
  phoneLocal: "912345678",
  birthDate: "1990-05-21",
  identityNumber: "001090012345",
  taxCode: "0312345678",
};

describe("toGarageCustomerPayload", () => {
  it("cá nhân gửi CCCD, ngày sinh và MST", () => {
    expect(toGarageCustomerPayload(base)).toMatchObject({
      name: "An",
      phone: "84912345678",
      customerType: GarageCustomerType.INDIVIDUAL,
      birthDate: "1990-05-21",
      identityNumber: "001090012345",
      taxCode: "0312345678",
      email: null,
    });
  });

  it("công ty gửi MST, bỏ CCCD và ngày sinh", () => {
    expect(
      toGarageCustomerPayload({
        ...base,
        customerType: GarageCustomerType.COMPANY,
      }),
    ).toMatchObject({
      customerType: GarageCustomerType.COMPANY,
      taxCode: "0312345678",
      identityNumber: null,
      birthDate: null,
    });
  });

  it.each([
    GarageCustomerType.INSURER,
    GarageCustomerType.SUPPLIER,
    GarageCustomerType.INTERNAL,
    GarageCustomerType.OUTSOURCE,
  ])("loại tổ chức %s gửi MST như công ty, bỏ CCCD và ngày sinh", (type) => {
    expect(
      toGarageCustomerPayload({ ...base, customerType: type }),
    ).toMatchObject({
      customerType: type,
      taxCode: "0312345678",
      identityNumber: null,
      birthDate: null,
    });
  });
});
