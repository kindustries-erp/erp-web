import { describe, expect, it } from "vitest";
import {
  formatInvoiceMoney,
  isInvoiceView,
  resolveInvoiceBranches,
  resolveInvoiceBranchLabels,
  shouldShowInvoiceLookupAction,
} from "./invoiceLookup.rule";

describe("invoiceLookup.rule", () => {
  const branchMap = new Map([
    ["b1", { id: "b1", code: "PQ", name: "Phổ Quang" }],
    ["b2", { id: "b2", code: "BT", name: "Bình Thạnh" }],
  ]);

  it("shows lookup action only for IN invoices without PDF", () => {
    expect(
      shouldShowInvoiceLookupAction("IN", {
        pdfFileKey: null,
        attachmentCount: 0,
        pdfSource: null,
      }),
    ).toBe(true);
    expect(
      shouldShowInvoiceLookupAction("IN", {
        pdfFileKey: "k.pdf",
        attachmentCount: 0,
        pdfSource: null,
      }),
    ).toBe(false);
    expect(
      shouldShowInvoiceLookupAction("OUT", {
        pdfFileKey: null,
        attachmentCount: 0,
        pdfSource: null,
      }),
    ).toBe(false);
  });

  it("resolves branches from API branches array first, then branchMap", () => {
    expect(
      resolveInvoiceBranches(
        {
          branches: [{ id: "b1", code: "PQ", name: "Phổ Quang" }],
          branchIds: ["b2"],
          branchId: "b2",
        },
        branchMap,
      ),
    ).toEqual([{ id: "b1", code: "PQ", name: "Phổ Quang" }]);

    expect(
      resolveInvoiceBranchLabels(
        { branchIds: ["b1", "b2"], branchId: "b1" },
        branchMap,
      ),
    ).toBe("Phổ Quang, Bình Thạnh");
  });

  it("validates invoice views and formats money", () => {
    expect(isInvoiceView("overview")).toBe(true);
    expect(isInvoiceView("audit")).toBe(true);
    expect(isInvoiceView("unknown")).toBe(false);
    expect(formatInvoiceMoney(1250000)).toContain("₫");
  });
});
