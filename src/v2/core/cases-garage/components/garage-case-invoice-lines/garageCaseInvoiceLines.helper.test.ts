import { describe, expect, it } from "vitest";
import type { GarageCaseInvoiceLine } from "../../cases";
import {
  buildGarageInvoiceBalance,
  buildGarageInvoiceLinesPayload,
  compareGarageInvoiceTotal,
  computeGarageInvoiceLineAmount,
  createGarageInvoiceLinesState,
  createGarageInvoiceLineDraftFromStock,
  createNewGarageInvoiceLineDraft,
  isGarageInvoiceLinesDirty,
  validateGarageInvoiceLineDrafts,
} from "./garageCaseInvoiceLines.helper";

const line = (
  patch: Partial<GarageCaseInvoiceLine> = {},
): GarageCaseInvoiceLine => ({
  id: "l1",
  lineNumber: 1,
  description: null,
  productCode: "DV01",
  productName: "Công sơn",
  productTypeCode: "DV",
  unitName: "Lần",
  quantity: 2,
  unitPrice: 500_000,
  lineDiscountAmount: 100_000,
  taxRate: 10,
  amountBeforeTax: 900_000,
  amountWithTax: 990_000,
  sourceLineId: "src-1",
  ...patch,
});

describe("computeGarageInvoiceLineAmount", () => {
  it("trước thuế = (SL ?? 1) × đơn giá − chiết khấu; có thuế làm tròn 2 số", () => {
    const [draft] = createGarageInvoiceLinesState([line()]).drafts;
    expect(computeGarageInvoiceLineAmount(draft)).toEqual({
      gross: 1_000_000,
      beforeTax: 900_000,
      withTax: 990_000,
    });
    expect(
      computeGarageInvoiceLineAmount({
        ...draft,
        quantity: null,
        unitPrice: 333.333,
        lineDiscountAmount: null,
        taxRate: 8,
      }),
    ).toEqual({ gross: 333.33, beforeTax: 333.33, withTax: 360 });
  });
});

describe("createGarageInvoiceLinesState", () => {
  it("map dòng đã lưu sang dòng nhập, giữ dòng thực làm nguồn theo khóa, SL thiếu thì 1", () => {
    const state = createGarageInvoiceLinesState([
      line(),
      line({
        id: "l2",
        quantity: null,
        productTypeCode: null,
        sourceLineId: null,
      }),
    ]);
    expect(state.drafts.map((d) => d.key)).toEqual(["inv-0", "inv-1"]);
    expect(state.drafts[0]).toMatchObject({
      lineId: null,
      productName: "Công sơn",
      quantity: 2,
      unitPrice: 500_000,
      taxRate: 10,
    });
    expect(state.drafts[1]).toMatchObject({
      quantity: 1,
      productTypeCode: "PT",
    });
    expect(state.sources).toEqual({ "inv-0": "src-1", "inv-1": null });
  });
});

describe("buildGarageInvoiceLinesPayload", () => {
  it("bỏ dòng trống, đánh số lại, chuỗi rỗng thành undefined, kèm sourceLineId", () => {
    const state = createGarageInvoiceLinesState([line()]);
    state.drafts.push(createNewGarageInvoiceLineDraft(1));
    state.drafts.unshift({
      ...createNewGarageInvoiceLineDraft(2, "DV"),
      productName: " Rửa xe ",
      unitPrice: 50_000,
    });
    expect(buildGarageInvoiceLinesPayload(state)).toEqual([
      {
        lineNumber: 1,
        productTypeCode: "DV",
        productCode: undefined,
        productName: "Rửa xe",
        description: undefined,
        unitName: undefined,
        quantity: 1,
        unitPrice: 50_000,
        lineDiscountAmount: undefined,
        taxRate: undefined,
        sourceLineId: undefined,
      },
      expect.objectContaining({
        lineNumber: 2,
        productName: "Công sơn",
        sourceLineId: "src-1",
        lineDiscountAmount: 100_000,
      }),
    ]);
  });

  it("bảng rỗng gửi mảng rỗng (xóa hết)", () => {
    expect(buildGarageInvoiceLinesPayload({ drafts: [], sources: {} })).toEqual(
      [],
    );
  });
});

describe("đối chiếu tổng", () => {
  it("khớp khi lệch dưới 1 đồng; difference = tổng hóa đơn − tổng phiếu", () => {
    expect(compareGarageInvoiceTotal(1000.5, 1000)).toEqual({
      total: 1000.5,
      caseTotal: 1000,
      difference: 0.5,
      matched: true,
    });
    expect(compareGarageInvoiceTotal(999, 1000).matched).toBe(false);
    expect(compareGarageInvoiceTotal(999, 1000).difference).toBe(-1);
  });

  it("tính từ bảng đang sửa, bỏ dòng trống", () => {
    const { drafts } = createGarageInvoiceLinesState([line()]);
    drafts.push(createNewGarageInvoiceLineDraft(1));
    expect(buildGarageInvoiceBalance(drafts, 990_000)).toMatchObject({
      total: 990_000,
      matched: true,
    });
    expect(buildGarageInvoiceBalance(drafts, 1_000_000).matched).toBe(false);
  });
});

describe("validateGarageInvoiceLineDrafts", () => {
  it("báo dòng thiếu tên lẫn diễn giải, số âm, VAT > 100, chiết khấu vượt thành tiền", () => {
    const base = createGarageInvoiceLinesState([line()]).drafts[0];
    const drafts = [
      base,
      { ...base, key: "a", productName: "", description: "" },
      { ...base, key: "b", productName: "", description: "Diễn giải" },
      { ...base, key: "c", unitPrice: -1 },
      { ...base, key: "d", taxRate: 101 },
      { ...base, key: "e", lineDiscountAmount: 1_000_001 },
      createNewGarageInvoiceLineDraft(9),
    ];
    expect(validateGarageInvoiceLineDrafts(drafts)).toEqual([
      "a",
      "c",
      "d",
      "e",
    ]);
  });
});

describe("isGarageInvoiceLinesDirty", () => {
  it("so theo body sẽ gửi: thêm dòng trống không tính là đổi", () => {
    const saved = createGarageInvoiceLinesState([line()]);
    const same = {
      ...saved,
      drafts: [...saved.drafts, createNewGarageInvoiceLineDraft(1)],
    };
    expect(isGarageInvoiceLinesDirty(same, saved)).toBe(false);
    const changed = {
      ...saved,
      drafts: [{ ...saved.drafts[0], unitPrice: 600_000 }],
    };
    expect(isGarageInvoiceLinesDirty(changed, saved)).toBe(true);
  });
});

describe("createGarageInvoiceLineDraftFromStock", () => {
  it("lấy mã, tên, đơn vị của món kho hóa đơn; đơn giá để trống cho người dùng nhập", () => {
    const draft = createGarageInvoiceLineDraftFromStock(7, {
      itemCode: "HD-1",
      itemName: "Lọc dầu",
      unit: null,
    });
    expect(draft).toMatchObject({
      key: "inv-pick-HD-1-7",
      productCode: "HD-1",
      productName: "Lọc dầu",
      unitName: "",
      unitPrice: null,
    });
  });
});
