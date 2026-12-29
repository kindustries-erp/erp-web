import { describe, expect, it } from "vitest";
import { receiptProposalFixture as proposal } from "../receiptInvoice.fixture";
import type { GoodsReceiptFormLine } from "./goodsReceiptLine";
import {
  chooseInvoiceLine,
  groupReceiptInvoices,
  invoiceLinesFor,
  linesOutsideInvoices,
  newNameCount,
  proposalChoices,
  proposalError,
  proposalPriceDiff,
  toDocumentInputs,
} from "./receiptInvoiceDocument";

const base = proposalChoices(proposal, {});
const pick = (over: typeof base) => ({ ...base, ...over });
const [oil, pad] = proposal.lines;
const [oilLine, padLine] = proposal.invoiceLines;

describe("receiptInvoiceDocument", () => {
  it("lấy phần xếp sẵn, phần kế toán sửa đè lên; món bỏ trống không gửi đi", () => {
    expect(toDocumentInputs(base)).toEqual([
      { receiptLineId: "l1", invoiceItemId: "x1", qty: 10 },
    ]);
    const edited = proposalChoices(proposal, {
      l2: { invoiceItemId: "x2", qty: 4 },
    });
    expect(toDocumentInputs(edited)).toHaveLength(2);
  });

  it("chỉ cho chọn dòng chưa gắn mã hoặc đúng mã, còn số lượng", () => {
    const ids = (line: typeof oil) =>
      invoiceLinesFor(line, proposal.invoiceLines).map((r) => r.invoiceItemId);
    expect(ids(oil)).toEqual(["x1", "x2"]);
    expect(ids(pad)).toEqual(["x2"]);
    expect(invoiceLinesFor(pad, [{ ...padLine, openQty: 0 }])).toEqual([]);
  });

  it("số điền sẵn trừ phần món khác đã dùng của cùng dòng hóa đơn", () => {
    expect(chooseInvoiceLine(pad, padLine, base).qty).toBe(10);
    expect(
      chooseInvoiceLine(
        pad,
        padLine,
        pick({ l1: { invoiceItemId: "x2", qty: 7 } }),
      ).qty,
    ).toBe(3);
    expect(chooseInvoiceLine(pad, undefined, base)).toEqual({
      invoiceItemId: null,
      qty: 0,
    });
  });

  it("chặn chưa chọn, thiếu số, vượt phiếu, vượt hóa đơn, một tên hai mã hàng", () => {
    const none = { invoiceItemId: null, qty: 0 };
    expect(proposalError(undefined, {})).toBe("EMPTY");
    expect(proposalError(proposal, pick({ l1: none }))).toBe("EMPTY");
    expect(
      proposalError(proposal, pick({ l1: { invoiceItemId: "x1", qty: 0 } })),
    ).toBe("NO_QTY");
    expect(
      proposalError(proposal, pick({ l1: { invoiceItemId: "x1", qty: 11 } })),
    ).toBe("OVER_RECEIPT");
    const shared = (a: number, b: number) =>
      pick({
        l1: { invoiceItemId: "x2", qty: a },
        l2: { invoiceItemId: "x2", qty: b },
      });
    expect(proposalError(proposal, shared(6, 6))).toBe("OVER_INVOICE");
    expect(proposalError(proposal, shared(5, 5))).toBe("TWO_CODES");
    expect(proposalError(proposal, base)).toBeNull();
  });

  it("lệch giá và số tên hàng mới sẽ nhớ", () => {
    expect(proposalPriceDiff(pad, padLine)).toBeCloseTo(0.04);
    expect(proposalPriceDiff({ ...pad, unitCost: 0 }, padLine)).toBeNull();
    expect(proposalPriceDiff(oil, undefined)).toBeNull();
    expect(oilLine.itemCode).toBe("PT-1");
    expect(newNameCount(proposal, base)).toBe(0);
    expect(
      newNameCount(proposal, pick({ l2: { invoiceItemId: "x2", qty: 1 } })),
    ).toBe(1);
  });

  it("gộp món theo hóa đơn; món chưa trọn hóa đơn nằm riêng", () => {
    const match = (invoiceId: string, qty: number, matchedBy = "AUTO") => ({
      id: `${invoiceId}-${qty}`,
      invoiceId,
      invoiceNo: invoiceId,
      invoiceDate: "2026-12-25",
      qty,
      matchedBy,
    });
    const line = (id: string, over: Partial<GoodsReceiptFormLine>) =>
      ({
        id,
        itemName: id,
        unit: "Cái",
        unitCost: "100",
        ...over,
      }) as GoodsReceiptFormLine;
    const lines = [
      line("a", {
        invoiceStatus: "INVOICED",
        matchedInvoices: [match("i1", 6), match("i2", 4)],
      }),
      line("b", {
        invoiceStatus: "PENDING",
        matchedInvoices: [match("i1", 2, "MANUAL")],
      }),
      line("c", { invoiceStatus: "NO_INVOICE" }),
      line("d", { invoiceStatus: "INVOICED", matchedInvoices: [] }),
    ];
    expect(
      groupReceiptInvoices(lines).map((g) => [
        g.invoiceId,
        g.items.map((i) => `${i.name}${i.qty}`).join(),
        g.amount,
        g.auto,
      ]),
    ).toEqual([
      ["i1", "a6,b2", 800, false],
      ["i2", "a4", 400, true],
    ]);
    expect(linesOutsideInvoices(lines).map((l) => l.id)).toEqual([
      "b",
      "c",
      "d",
    ]);
  });
});
