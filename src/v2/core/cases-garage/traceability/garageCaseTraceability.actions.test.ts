import { describe, expect, it } from "vitest";
import {
  findGarageInvoiceLinkId,
  garageLinkedInvoiceIds,
  lockGarageNonInvoiceUnlinks,
  resolveGarageAddLink,
  resolveGarageUnlink,
} from "./garageCaseTraceability.actions";

const n = (id: string, docType: string) => ({ id, docType }) as never;

describe("resolveGarageAddLink", () => {
  it.each([
    [undefined, "INVOICE", "ADD_INVOICE"],
    ["INVOICE", undefined, "ADD_INVOICE"],
    [undefined, "PURCHASE_ORDER", "PO_UNSUPPORTED"],
    ["ORDER_STOCK", undefined, "PO_UNSUPPORTED"],
    [undefined, "SALES_ORDER", "SO_UNSUPPORTED"],
    ["PAYMENT", undefined, "ADD_SETTLEMENT"],
    [undefined, undefined, "ADD_SETTLEMENT"],
  ])("%s / %s → %s", (stage, doc, expected) => {
    expect(resolveGarageAddLink(stage as never, doc as never)).toBe(expected);
  });
});

describe("resolveGarageUnlink", () => {
  it("gỡ hóa đơn đang gắn", () => {
    expect(
      resolveGarageUnlink(
        n("i1", "INVOICE"),
        [],
        [{ id: "link-1", invoiceId: "i1" }],
      ),
    ).toEqual({ kind: "INVOICE", id: "link-1" });
  });
  it("gỡ khoản thu/chi theo id node thủ công và theo giao dịch ngân hàng", () => {
    const s = [{ id: "s1" }, { id: "s2", bank_transaction_id: "bt" }];
    expect(resolveGarageUnlink(n("manual-s1", "BANK_TXN"), s, [])).toEqual({
      kind: "SETTLEMENT",
      id: "s1",
    });
    expect(resolveGarageUnlink(n("bt", "BANK_TXN"), s, [])).toEqual({
      kind: "SETTLEMENT",
      id: "s2",
    });
  });
  it("trả null cho node không gỡ được", () => {
    expect(resolveGarageUnlink(n("p", "PURCHASE_ORDER"), [], [])).toBeNull();
    expect(resolveGarageUnlink(n("x", "INVOICE"), [], [])).toBeNull();
  });
});

describe("garageLinkedInvoiceIds", () => {
  it("lấy id hóa đơn đã gắn, bỏ dòng thiếu", () => {
    expect(
      garageLinkedInvoiceIds([
        { id: "l1", invoiceId: "a" },
        { id: "l2", invoiceId: null },
      ]),
    ).toEqual(["a"]);
  });
});

describe("findGarageInvoiceLinkId", () => {
  const rows = [{ id: "l1", invoiceId: "i1" }];
  it("node hóa đơn đang gắn ra id liên kết; node khác hoặc chưa gắn thì null", () => {
    expect(findGarageInvoiceLinkId(n("i1", "INVOICE"), rows)).toBe("l1");
    expect(findGarageInvoiceLinkId(n("i9", "INVOICE"), rows)).toBeNull();
    expect(findGarageInvoiceLinkId(n("i1", "BANK_TXN"), rows)).toBeNull();
  });
});

describe("lockGarageNonInvoiceUnlinks", () => {
  it("chỉ hóa đơn gỡ được; node khác bị khóa gỡ, không đổi gì khác", () => {
    const graph = {
      nodes: [n("i1", "INVOICE"), n("b1", "BANK_TXN")],
      edges: [],
    } as never;
    const locked = lockGarageNonInvoiceUnlinks(graph);
    expect(locked.nodes).toEqual([
      { id: "i1", docType: "INVOICE" },
      { id: "b1", docType: "BANK_TXN", unlinkLocked: true },
    ]);
    expect(locked.edges).toBe((graph as { edges: [] }).edges);
  });
});
