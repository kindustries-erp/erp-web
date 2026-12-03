import { describe, expect, it } from "vitest";
import type { AiInvoicePreview, AiInvoicePreviewLine } from "../aiHub.type";
import {
  applyEnsuredItems,
  clearNewCodes,
  mergePreviewLines,
  selectedNewItems,
  toEnsureInputs,
  toNewItemDrafts,
} from "./aiAttachmentLines.helper";

const line = (patch: Partial<AiInvoicePreviewLine>): AiInvoicePreviewLine => ({
  itemName: "Lọc dầu",
  itemCode: null,
  unit: "Cái",
  qtyRequested: 1,
  estUnitPrice: null,
  itemType: "PT",
  lineType: "GOODS",
  match: { status: "MATCHED" },
  ...patch,
});

const preview = (lines: AiInvoicePreviewLine[]): AiInvoicePreview => ({
  invoice: {
    sellerName: null,
    sellerTaxCode: null,
    invoiceNo: null,
    invoiceDate: null,
    total: null,
  },
  lines,
  warnings: [],
  ai: { tier: "low", model: "m", latencyMs: 1 },
});

describe("aiAttachmentLines.helper", () => {
  it("gộp nhiều tệp: trùng mã (không phân biệt hoa thường) hoặc trùng tên thì cộng số lượng", () => {
    const merged = mergePreviewLines([
      preview([
        line({ itemCode: "pt-1", qtyRequested: 2, estUnitPrice: 100 }),
        line({
          itemName: "Keo  dán",
          qtyRequested: 1,
          match: { status: "NEW" },
        }),
      ]),
      preview([
        line({ itemCode: "PT-1", qtyRequested: 3, estUnitPrice: 120 }),
        line({
          itemName: "keo dán",
          qtyRequested: 0.5,
          match: { status: "NEW" },
        }),
      ]),
    ]);

    expect(merged).toHaveLength(2);
    expect(merged[0]).toMatchObject({
      itemCode: "pt-1",
      qty: 5,
      estUnitPrice: 100,
    });
    expect(merged[1]).toMatchObject({ qty: 1.5, isNew: true, itemCode: "" });
  });

  it("món mới: mặc định chọn hết, bỏ món trống tên khi tạo", () => {
    const lines = mergePreviewLines([
      preview([
        line({ itemName: "Keo", itemCode: "K1", match: { status: "NEW" } }),
        line({ itemName: "Dầu", itemCode: "D1" }),
      ]),
    ]);
    const drafts = toNewItemDrafts(lines);
    expect(drafts).toEqual([
      expect.objectContaining({
        key: lines[0].key,
        selected: true,
        itemCode: "K1",
      }),
    ]);
    expect(selectedNewItems([{ ...drafts[0], itemName: "  " }])).toEqual([]);
    expect(toEnsureInputs(drafts)).toEqual([
      { itemName: "Keo", itemCode: "K1", unit: "Cái", itemType: "PT" },
    ]);
  });

  it("gắn mã vừa tạo; món không chọn thì để trống mã", () => {
    const lines = mergePreviewLines([
      preview([
        line({ itemName: "Keo", itemCode: "K1", match: { status: "NEW" } }),
        line({ itemName: "Sơn", itemCode: "S1", match: { status: "NEW" } }),
        line({ itemName: "Dầu", itemCode: "D1" }),
      ]),
    ]);
    const drafts = toNewItemDrafts(lines);
    const chosen = [{ ...drafts[0], itemName: "Keo 502" }];

    const applied = applyEnsuredItems(lines, chosen, [
      {
        id: "i1",
        itemCode: "VT-0009",
        itemName: "Keo 502",
        itemType: "VT",
        created: true,
      },
    ]);

    expect(applied[0]).toMatchObject({
      itemName: "Keo 502",
      itemCode: "VT-0009",
      itemType: "VT",
      isNew: false,
    });
    expect(applied[1]).toMatchObject({ itemCode: "", isNew: true });
    expect(applied[2]).toMatchObject({ itemCode: "D1" });
    expect(clearNewCodes(lines).map((l) => l.itemCode)).toEqual(["", "", "D1"]);
  });
});
