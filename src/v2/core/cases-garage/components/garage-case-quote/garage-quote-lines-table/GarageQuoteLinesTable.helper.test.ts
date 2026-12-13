import { describe, expect, it } from "vitest";
import { caseLine } from "../mocks/garageQuote.fixture";
import { splitGarageQuoteLines } from "./GarageQuoteLinesTable.helper";

describe("splitGarageQuoteLines", () => {
  it("chia DV là dịch vụ, bỏ dòng đã xóa, xếp theo số thứ tự", () => {
    const { parts, services } = splitGarageQuoteLines([
      caseLine({ id: "b", lineNumber: 2 }),
      caseLine({ id: "dv", productTypeCode: "DV" }),
      caseLine({ id: "a", lineNumber: 1 }),
      caseLine({ id: "x", externalDeletedAt: "2026-11-01T00:00:00Z" }),
    ]);
    expect(parts.map((line) => line.id)).toEqual(["a", "b"]);
    expect(services.map((line) => line.id)).toEqual(["dv"]);
  });
});
