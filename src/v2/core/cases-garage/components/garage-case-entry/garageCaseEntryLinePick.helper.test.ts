import { describe, expect, it } from "vitest";
import {
  addGarageItemToLines,
  applyGarageItemPickToLine,
} from "./garageCaseEntryLinePick.helper";
import { createNewGarageCaseLineDraft } from "./garageCaseEntryLines.helper";

const item = {
  itemCode: "PT-1",
  itemName: "Lọc dầu",
  unit: "Cái",
  itemType: "PT",
  unitPrice: 200000,
  unitCost: 120000,
};

describe("điền mã hàng vào dòng hạng mục", () => {
  it("điền mã, tên, ĐVT, loại; giá bán là đơn giá, giá mua là giá vốn", () => {
    expect(
      applyGarageItemPickToLine(createNewGarageCaseLineDraft(0), item),
    ).toMatchObject({
      productCode: "PT-1",
      productName: "Lọc dầu",
      unitName: "Cái",
      productTypeCode: "PT",
      unitPrice: 200000,
      unitCost: 120000,
    });
  });

  it("mã dịch vụ GCN thì tự đánh dấu; mã khác hoặc phụ tùng thì bỏ dấu", () => {
    const service = { ...item, itemCode: "DV-1", itemType: "DV" };
    const picked = applyGarageItemPickToLine(createNewGarageCaseLineDraft(0), {
      ...service,
      isOutsourced: true,
    });
    expect(picked.isOutsourced).toBe(true);
    expect(applyGarageItemPickToLine(picked, service).isOutsourced).toBe(false);
    expect(
      applyGarageItemPickToLine(picked, { ...item, isOutsourced: true })
        .isOutsourced,
    ).toBe(false);
  });

  it("danh mục thiếu giá thì giữ giá đang nhập", () => {
    const draft = {
      ...createNewGarageCaseLineDraft(0),
      unitPrice: 50000,
      unitCost: 30000,
    };
    expect(
      applyGarageItemPickToLine(draft, { itemCode: "DV-1", itemName: "Công" }),
    ).toMatchObject({ unitPrice: 50000, unitCost: 30000 });
  });

  it("có dòng trống cuối bảng thì điền vào dòng đó", () => {
    const lines = [createNewGarageCaseLineDraft(0)];
    const next = addGarageItemToLines(lines, item, "k");
    expect(next).toHaveLength(1);
    expect(next[0]).toMatchObject({ key: "new-0", productCode: "PT-1" });
  });

  it("dòng cuối đã nhập thì nối dòng mới với khóa riêng", () => {
    const lines = [
      { ...createNewGarageCaseLineDraft(0), productName: "Rửa xe" },
    ];
    const next = addGarageItemToLines(lines, item, "item-1");
    expect(next).toHaveLength(2);
    expect(next[1]).toMatchObject({ key: "item-1", productCode: "PT-1" });
  });
});
