import { describe, expect, it } from "vitest";
import { toInvoiceRow, toInvoiceSummary } from "./invoiceRowAdapter";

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

  it("maps pdfSource and pdfError for the original PDF column", () => {
    expect(
      toInvoiceRow({ id: "1", pdfSource: "failed", pdfError: "timeout" }, "IN"),
    ).toMatchObject({ pdfSource: "failed", pdfError: "timeout" });
    expect(toInvoiceRow({ id: "2" }, "IN").pdfSource).toBeNull();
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
