import { afterEach, describe, expect, it, vi } from "vitest";
import type { TraceabilityNode } from "../types/traceability.type";

const openGlobalDocument = vi.hoisted(() => vi.fn(() => true));
vi.mock("@/v2/shared/stores/useV2GlobalDocumentDrawerStore", () => ({
  useV2GlobalDocumentDrawerStore: { getState: () => ({ openGlobalDocument }) },
}));

import { OPEN_ERP_DOCUMENT_EVENT } from "./traceability.openDocument";
import { openV2TraceDocument } from "./traceability.openV2Document";

const node = (docType: string, metadata?: Record<string, unknown>) =>
  ({ id: "d1", docType, docNo: "1", metadata }) as unknown as TraceabilityNode;

describe("openV2TraceDocument", () => {
  afterEach(() => vi.clearAllMocks());

  it.each([
    ["INVOICE", "invoice"],
    ["BANK_TXN", "cashflow_management"],
    ["GARAGE_CASE", "garage_case"],
  ])("%s mở drawer V2 %s", (docType, expected) => {
    expect(openV2TraceDocument(node(docType))).toBe(true);
    expect(openGlobalDocument).toHaveBeenCalledWith({
      docType: expected,
      recordId: "d1",
    });
  });

  it("loại chưa có drawer V2 thì phát sự kiện toàn cục", () => {
    const handler = vi.fn();
    window.addEventListener(OPEN_ERP_DOCUMENT_EVENT, handler);
    expect(openV2TraceDocument(node("PURCHASE_ORDER"))).toBe(true);
    window.removeEventListener(OPEN_ERP_DOCUMENT_EVENT, handler);
    expect(handler).toHaveBeenCalledTimes(1);
    expect(openGlobalDocument).not.toHaveBeenCalled();
  });

  it("khoản ngoài hệ thống và bút toán thì không mở", () => {
    expect(openV2TraceDocument(node("BANK_TXN", { isOffSystem: true }))).toBe(
      false,
    );
    expect(openV2TraceDocument(node("JOURNAL_ENTRY"))).toBe(false);
    expect(openGlobalDocument).not.toHaveBeenCalled();
  });
});
