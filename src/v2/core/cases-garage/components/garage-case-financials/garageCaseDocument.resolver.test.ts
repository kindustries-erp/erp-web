import { describe, expect, it } from "vitest";
import type { TraceabilityNode } from "@/v2/shared/components/organisms/v2-document-traceability";
import { resolveGarageDocumentFromNode } from "./garageCaseDocument.resolver";
import {
  linkedInvoice,
  settlement,
} from "./mocks/garageCaseFinancials.fixture";

const node = (overrides: Partial<TraceabilityNode>): TraceabilityNode => ({
  id: "inv-1",
  docType: "INVOICE",
  docNo: "125",
  title: "Hóa đơn",
  isCurrent: false,
  depth: 1,
  hasPermission: true,
  restricted: false,
  requiredResource: "invoices",
  ...overrides,
});

describe("resolveGarageDocumentFromNode", () => {
  const settlements = [
    settlement(),
    settlement({ id: "st-2", bankTransactionId: null }),
  ];
  const invoices = [linkedInvoice()];
  const resolve = (overrides: Partial<TraceabilityNode>, list = settlements) =>
    resolveGarageDocumentFromNode(node(overrides), list, invoices);

  it("khớp hóa đơn theo invoiceId, giao dịch theo bankTransactionId hoặc khoản ghi tay", () => {
    expect(resolve({})).toMatchObject({
      kind: "invoice",
      record: { id: "link-1" },
    });
    expect(resolve({ id: "bank-1", docType: "BANK_TXN" })).toMatchObject({
      kind: "settlement",
      record: { id: "st-1" },
    });
    expect(resolve({ id: "manual-st-2", docType: "BANK_TXN" })).toMatchObject({
      kind: "settlement",
      record: { id: "st-2" },
    });
  });

  it("một giao dịch có nhiều dòng cấn trừ thì hiện số của nút", () => {
    const split = [settlement(), settlement({ id: "st-3" })];
    expect(resolve({ id: "bank-1", docType: "BANK_TXN" }, split)?.kind).toBe(
      "node",
    );
  });

  it("chứng từ chặng xa không có trong danh sách của phiếu thì hiện số của nút", () => {
    expect(resolve({ id: "inv-9" })?.kind).toBe("node");
    expect(resolve({ docType: "PURCHASE_ORDER" })?.kind).toBe("node");
  });

  it("nút gốc và nút không có quyền thì không mở", () => {
    expect(resolve({ isCurrent: true })).toBeNull();
    expect(resolve({ restricted: true })).toBeNull();
    expect(resolve({ hasPermission: false })).toBeNull();
  });
});
