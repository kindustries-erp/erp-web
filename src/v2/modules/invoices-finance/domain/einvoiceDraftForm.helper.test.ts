import { describe, expect, it } from "vitest";
import {
  NO_TAX,
  einvoiceFormTotals,
  emptyEinvoiceLine,
  fillEinvoiceDefaultTax,
  toEinvoiceForm,
  toManualEinvoice,
  validateEinvoiceForm,
} from "./einvoiceDraftForm.helper";

const line = (over = {}) => ({
  ...emptyEinvoiceLine(),
  itemName: "Tư vấn",
  quantity: 2,
  unitPrice: 500_000,
  taxRate: "8",
  ...over,
});
const form = (over = {}) => ({
  ...toEinvoiceForm(),
  name: "Nguyễn A",
  lines: [line()],
  ...over,
});

describe("einvoiceDraftForm.helper", () => {
  it("tổng làm tròn từng dòng như backend, dòng không chịu thuế không có thuế", () => {
    expect(
      einvoiceFormTotals([
        line(),
        line({ quantity: 1.5, unitPrice: 333.33 }),
        line({ quantity: 1, unitPrice: 1000, taxRate: NO_TAX }),
      ]),
    ).toEqual({ beforeTax: 1_001_500, tax: 80_040, total: 1_081_540 });
  });

  it("báo lỗi đúng trường và đúng dòng", () => {
    const bad = line({ itemName: " " });
    const zero = line({ unitPrice: null });
    expect(
      validateEinvoiceForm(
        form({ name: "", taxCode: "123", email: "x", lines: [bad, zero] }),
      ),
    ).toEqual({
      name: "name",
      taxCode: "taxCode",
      address: "address",
      email: "email",
      [`line:${bad.key}`]: "lineName",
      [`line:${zero.key}`]: "lineAmount",
    });
    expect(validateEinvoiceForm(form())).toEqual({});
  });

  it("dòng chưa chọn thuế: theo mức đang cài, chưa tải được mức thì báo lỗi chứ không ngầm lấy 0%", () => {
    const unset = line({ taxRate: "" });
    const draft = form({ lines: [unset, line({ taxRate: NO_TAX })] });
    expect(
      fillEinvoiceDefaultTax(draft, 10).lines.map((l) => l.taxRate),
    ).toEqual(["10", NO_TAX]);
    expect(validateEinvoiceForm(fillEinvoiceDefaultTax(draft, null))).toEqual({
      [`line:${unset.key}`]: "lineTax",
    });
  });

  it("có MST thì bỏ CCCD, ô trống gửi null", () => {
    const input = toManualEinvoice(
      form({
        taxCode: "0100110768",
        address: " Hà Nội ",
        idNumber: "079123456789",
        lines: [line({ taxRate: NO_TAX })],
      }),
    );
    expect(input.buyer).toMatchObject({
      taxCode: "0100110768",
      address: "Hà Nội",
      idNumber: null,
      email: null,
    });
    expect(input.lines[0].taxRate).toBeNull();
  });

  it("mở lại nháp giữ nguyên nội dung, kể cả mã hàng và thuế 0%", () => {
    const manual = {
      buyer: {
        name: "A",
        taxCode: null,
        address: null,
        email: null,
        phone: null,
        idNumber: null,
      },
      lines: [
        {
          itemCode: "SP1",
          itemName: "X",
          unitName: "Cái",
          quantity: 1,
          unitPrice: 10,
          taxRate: 0,
        },
      ],
      note: null,
    };
    expect(toManualEinvoice(toEinvoiceForm(manual))).toEqual(manual);
  });
});
