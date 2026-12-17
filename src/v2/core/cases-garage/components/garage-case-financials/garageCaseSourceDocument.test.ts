import { describe, expect, it } from "vitest";
import { GarageCaseDocumentKind } from "./garageCaseFinancials.type";
import { resolveGarageSourceDocument } from "./garageCaseSourceDocument";
import {
  linkedInvoice,
  settlement,
} from "./mocks/garageCaseFinancials.fixture";

const node = (over: Record<string, unknown>) =>
  ({
    kind: GarageCaseDocumentKind.NODE,
    node: {
      id: "n1",
      docType: "BANK_TXN",
      restricted: false,
      hasPermission: true,
      ...over,
    },
  }) as never;

describe("resolveGarageSourceDocument", () => {
  it("hóa đơn liên kết: mở theo id hóa đơn; đã xóa hoặc thiếu id thì không", () => {
    const ref = (patch = {}) => ({
      kind: GarageCaseDocumentKind.INVOICE as const,
      record: linkedInvoice(patch),
    });
    expect(resolveGarageSourceDocument(ref())).toEqual({
      kind: "INVOICE",
      id: "inv-1",
    });
    expect(
      resolveGarageSourceDocument(ref({ isInvoiceDeleted: true })),
    ).toBeNull();
    expect(resolveGarageSourceDocument(ref({ invoiceId: null }))).toBeNull();
  });

  it("cấn trừ: giao dịch ngân hàng hoặc tiền mặt theo nguồn; nhập tay thì không", () => {
    const ref = (patch = {}) => ({
      kind: GarageCaseDocumentKind.SETTLEMENT as const,
      record: settlement(patch),
    });
    expect(resolveGarageSourceDocument(ref())).toEqual({
      kind: "BANK_TXN",
      id: "bank-1",
    });
    expect(
      resolveGarageSourceDocument(ref({ transactionSourceType: "CASH" })),
    ).toEqual({ kind: "CASH_TXN", id: "bank-1" });
    expect(
      resolveGarageSourceDocument(ref({ bankTransactionId: null })),
    ).toBeNull();
  });

  it("node sơ đồ: hóa đơn, giao dịch; bỏ node nhập tay, hạn chế, loại khác", () => {
    expect(resolveGarageSourceDocument(node({ docType: "INVOICE" }))).toEqual({
      kind: "INVOICE",
      id: "n1",
    });
    expect(
      resolveGarageSourceDocument(node({ metadata: { sourceType: "CASH" } })),
    ).toEqual({ kind: "CASH_TXN", id: "n1" });
    expect(resolveGarageSourceDocument(node({}))).toEqual({
      kind: "BANK_TXN",
      id: "n1",
    });
    expect(
      resolveGarageSourceDocument(
        node({ id: "manual-1", sourceChannel: "OFF_SYSTEM_MANUAL" }),
      ),
    ).toBeNull();
    expect(resolveGarageSourceDocument(node({ restricted: true }))).toBeNull();
    expect(
      resolveGarageSourceDocument(node({ docType: "PURCHASE_ORDER" })),
    ).toBeNull();
  });
});
