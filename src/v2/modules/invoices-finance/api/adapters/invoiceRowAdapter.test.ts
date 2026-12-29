import { describe, expect, it } from "vitest";
import {
  toInvoicePartnerLine,
  toInvoiceRow,
  toInvoiceSummary,
} from "./invoiceRowAdapter";

describe("toInvoiceRow", () => {
  it("uses the seller for IN invoices and the buyer for OUT invoices", () => {
    const row = {
      id: "1",
      invoiceNo: "00001",
      sellerName: "Seller",
      buyerName: "Buyer",
      invoiceDate: "2026-10-23T00:00:00",
    };
    expect(toInvoiceRow(row, "IN")).toMatchObject({
      partner: "Seller",
      invoiceDate: "2026-10-23",
    });
    expect(toInvoiceRow(row, "OUT")).toMatchObject({ partner: "Buyer" });
  });

  it.each([null, ""])(
    "khách cá nhân (tên đơn vị %j): đối tác là tên người mua",
    (buyerName) => {
      expect(
        toInvoiceRow(
          { id: "1", buyerName, buyerPersonalName: "Nguyễn Văn B" },
          "OUT",
        ).partner,
      ).toBe("Nguyễn Văn B");
    },
  );

  it("maps pdfSource and pdfError for the original PDF column", () => {
    expect(
      toInvoiceRow({ id: "1", pdfSource: "failed", pdfError: "timeout" }, "IN"),
    ).toMatchObject({ pdfSource: "failed", pdfError: "timeout" });
    expect(toInvoiceRow({ id: "2" }, "IN").pdfSource).toBeNull();
    expect(
      toInvoiceRow({ id: "3", pdfStatus: "AVAILABLE" }, "IN").pdfStatus,
    ).toBe("AVAILABLE");
  });

  it("converts decimal string amounts into numbers", () => {
    const row = toInvoiceRow(
      {
        id: "1",
        preVatAmount: "1000.50",
        vatAmount: "100.05",
        totalAmount: "1100.55",
      },
      "IN",
    );
    expect(row.preVat).toBe(1000.5);
    expect(row.vat).toBe(100.05);
    expect(row.total).toBe(1100.55);
    expect(row.totalAmount).toBe(1100.55);
  });

  it("maps POSTED status and falls back to 0 for missing amounts", () => {
    const row = toInvoiceRow(
      { id: "1", postingStatus: "POSTED", totalAmount: null },
      "IN",
    );
    expect(row.posting).toBe("POSTED");
    expect(row.total).toBe(0);
  });

  it("maps branches, related invoice, lookup info and file keys", () => {
    const row = toInvoiceRow(
      {
        id: "inv-2",
        status: "DRAFT",
        branches: [{ id: "b1", code: "PQ", name: "Phổ Quang" }],
        relatedInvoiceNo: "000100",
        relatedSerialNo: "C26TGA",
        providerCode: "MISA",
        lookupUrl: "https://meinvoice.vn",
        lookupCode: "XYZ",
        pdfFileKey: "a.pdf",
        xmlFileKey: "a.xml",
        attachmentCount: 2,
      },
      "IN",
    );
    expect(row).toMatchObject({
      status: "DRAFT",
      branches: [{ id: "b1", code: "PQ", name: "Phổ Quang" }],
      relatedInvoiceNo: "000100",
      relatedSerialNo: "C26TGA",
      providerCode: "MISA",
      lookupUrl: "https://meinvoice.vn",
      lookupCode: "XYZ",
      pdfFileKey: "a.pdf",
      xmlFileKey: "a.xml",
      attachmentCount: 2,
    });
  });
});

describe("toInvoiceRow items", () => {
  const base = { id: "1", invoiceNo: "1" };

  it("giữ thứ tự API trả và đổi chuỗi decimal sang số", () => {
    const { items } = toInvoiceRow(
      {
        ...base,
        items: [
          {
            id: "i1",
            lineNo: 1,
            itemCode: "PT-1",
            description: "Bìa nhựa",
            unit: "CÁI",
            quantity: "2.0000",
            unitPrice: "63546.5000",
            preVatAmount: "127093.00",
            vatRate: "0.0800",
          },
          { id: "i2" },
        ],
      },
      "IN",
    );
    expect(items?.[0]).toEqual({
      id: "i1",
      lineNo: 1,
      itemCode: "PT-1",
      description: "Bìa nhựa",
      unit: "CÁI",
      quantity: 2,
      unitPrice: 63546.5,
      preVatAmount: 127093,
      discountAmount: 0,
      vatRate: 0.08,
      vatRateLabel: null,
      vatAmount: 0,
      totalAmount: 0,
      lineKind: null,
      computedFields: [],
    });
    expect(items?.[1]).toMatchObject({
      id: "i2",
      quantity: null,
      unitPrice: null,
      vatRate: null,
      preVatAmount: 0,
    });
  });

  it("phân biệt chưa tải (undefined) với không có dòng ([])", () => {
    expect(toInvoiceRow(base, "IN").items).toBeUndefined();
    expect(toInvoiceRow({ ...base, items: [] }, "IN").items).toEqual([]);
  });
});

describe("toInvoiceRow: quan hệ và số tiền", () => {
  const dto = {
    id: "1",
    preVatAmount: "100.00",
    discountAmount: "20.00",
    totalAmount: "108.00",
  };

  it("đọc dòng tự tính, quan hệ và giá trị sau điều chỉnh", () => {
    const row = toInvoiceRow(
      {
        ...dto,
        taxInvoiceStatus: 5,
        grossAmount: 120,
        isCounted: true,
        adjustmentAmount: "-18.00",
        adjustmentCount: 1,
        effectiveAmount: "90.00",
        overpaidAmount: "0.00",
        relations: [{ role: "ADJUSTED_BY", id: "2", invoiceNo: "1830" }],
        items: [{ id: "i1", vatAmount: "8.00", computedFields: ["vatAmount"] }],
      },
      "OUT",
    );
    expect(row).toMatchObject({
      grossAmount: 120,
      adjustmentAmount: -18,
      adjustmentCount: 1,
      effectiveAmount: 90,
      overpaidAmount: 0,
    });
    expect(row.relations?.[0].invoiceNo).toBe("1830");
    expect(row.items?.[0]).toMatchObject({
      vatAmount: 8,
      computedFields: ["vatAmount"],
    });
  });

  it("API cũ chưa trả trường mới thì tự suy, không hỏng dòng", () => {
    expect(toInvoiceRow({ ...dto, taxInvoiceStatus: 4 }, "OUT")).toMatchObject({
      grossAmount: 120,
      isCounted: false,
      relations: [],
      effectiveAmount: undefined,
    });
  });
});

describe("toInvoiceSummary", () => {
  it("keeps the metric and null values returned for each summary key", () => {
    const summary = toInvoiceSummary({
      totalAmount: { total: 11, pageSubtotal: 4, cumulative: 7 },
      unknownKey: null,
    });
    expect(summary).toEqual({
      totalAmount: { total: 11, pageSubtotal: 4, cumulative: 7 },
      unknownKey: null,
    });
  });

  it("does not fill keys the API did not return, so the table computes them", () => {
    const summary = toInvoiceSummary({});
    expect(summary.totalAmount).toBeUndefined();
  });

  it("returns an empty object when summaries are missing", () => {
    expect(toInvoiceSummary(undefined)).toEqual({});
  });
});

describe("toInvoicePartnerLine", () => {
  it("giữ dấu tiền API trả và thông tin hóa đơn của dòng", () => {
    expect(
      toInvoicePartnerLine({
        id: "l1",
        invoiceId: "i1",
        invoiceNo: "1474",
        isCounted: false,
        lineKind: "DISCOUNT",
        preVatAmount: -100,
        totalAmount: -108,
      }),
    ).toMatchObject({
      id: "l1",
      invoiceId: "i1",
      invoiceNo: "1474",
      serialNo: "",
      isCounted: false,
      preVatAmount: -100,
      totalAmount: -108,
      unitPrice: null,
      computedFields: [],
    });
  });
});
