import { describe, expect, it } from "vitest";
import {
  caseDetail,
  caseLine,
} from "../garage-case-quote/mocks/garageQuote.fixture";
import {
  createGarageCaseLineDraft,
  createNewGarageCaseLineDraft,
} from "./garageCaseEntryLines.helper";
import { findGarageCaseMissingCostLines } from "./garageCaseEntryMissingCost.helper";

const line = (over: Parameters<typeof caseLine>[0]) =>
  caseLine({ partsCost: null, outsourceCost: null, ...over });
const find = (...services: ReturnType<typeof caseLine>[]) =>
  findGarageCaseMissingCostLines(caseDetail({ origin: "NATIVE", services }));

describe("findGarageCaseMissingCostLines", () => {
  it("phụ tùng để trống giá vốn là thiếu, số 0 là đã có", () => {
    expect(
      find(
        line({ id: "trong", productTypeCode: "PT" }),
        line({ id: "khong", productTypeCode: "PT", partsCost: 0 }),
        line({ id: "co", productTypeCode: "PT", partsCost: 50_000 }),
      ),
    ).toEqual(["trong"]);
  });

  it("dịch vụ chỉ thiếu khi có đánh dấu GCN", () => {
    expect(
      find(
        line({ id: "thuong", productTypeCode: "DV", isOutsourced: false }),
        line({ id: "gcn", productTypeCode: "DV", isOutsourced: true }),
      ),
    ).toEqual(["gcn"]);
  });

  it("tiền gia công từ bút toán KGara và dòng đã xóa không tính", () => {
    expect(
      find(
        line({
          id: "kgara",
          productTypeCode: "DV",
          isOutsourced: true,
          outsourceCost: 2_200_000,
        }),
        line({ id: "xoa", externalDeletedAt: "2026-12-01T00:00:00Z" }),
      ),
    ).toEqual([]);
  });

  it("đang sửa thì xét bản nháp, bỏ qua dòng trống mới thêm", () => {
    const saved = line({ id: "a", productTypeCode: "PT" });
    const record = caseDetail({ origin: "NATIVE", services: [saved] });
    const filled = { ...createGarageCaseLineDraft(saved), unitCost: 10_000 };
    const blank = createNewGarageCaseLineDraft(1);
    expect(findGarageCaseMissingCostLines(record, [filled, blank])).toEqual([]);
    expect(
      findGarageCaseMissingCostLines(record, [
        filled,
        { ...blank, productName: "Lọc dầu" },
      ]),
    ).toEqual(["new-1"]);
  });
});
