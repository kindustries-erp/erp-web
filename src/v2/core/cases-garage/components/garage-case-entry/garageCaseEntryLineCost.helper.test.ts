import { describe, expect, it } from "vitest";
import { caseLine } from "../garage-case-quote/mocks/garageQuote.fixture";
import {
  garageLinePartsCost,
  garageLineUnitCost,
  isGarageLineCostTotal,
} from "./garageCaseEntryLineCost.helper";

describe("giá vốn dòng hạng mục", () => {
  it("phiếu ERP lưu tổng vốn dòng, phiếu KGara lưu đơn giá vốn", () => {
    expect(isGarageLineCostTotal("NATIVE")).toBe(true);
    expect(isGarageLineCostTotal(undefined)).toBe(true);
    expect(isGarageLineCostTotal("KGARA_SYNC")).toBe(false);
  });

  it("đọc đơn giá vốn từ dòng đang lưu", () => {
    const line = caseLine({ quantity: 2, partsCost: 100_000 });
    expect(garageLineUnitCost(line, "NATIVE")).toBe(50_000);
    expect(garageLineUnitCost(line, "KGARA_SYNC")).toBe(100_000);
    expect(garageLineUnitCost({ ...line, partsCost: null }, "NATIVE")).toBe(
      null,
    );
    expect(garageLineUnitCost({ ...line, quantity: null }, "NATIVE")).toBe(
      100_000,
    );
  });

  it("dòng mới: phiếu ERP gửi đơn giá vốn × SL, phiếu KGara gửi đơn giá vốn", () => {
    const draft = { unitCost: 80_000, quantity: 3 };
    expect(garageLinePartsCost(draft, "NATIVE")).toBe(240_000);
    expect(garageLinePartsCost(draft, "KGARA_SYNC")).toBe(80_000);
  });

  it("giá vốn trống thì không gửi", () => {
    expect(
      garageLinePartsCost({ unitCost: null, quantity: 1 }, "NATIVE"),
    ).toBeUndefined();
  });

  it("không đổi giá vốn và SL thì gửi lại đúng số đang lưu (không lệch làm tròn)", () => {
    const line = caseLine({ quantity: 3, partsCost: 100_000 });
    const unitCost = garageLineUnitCost(line, "NATIVE");
    expect(garageLinePartsCost({ unitCost, quantity: 3 }, "NATIVE", line)).toBe(
      100_000,
    );
    expect(garageLinePartsCost({ unitCost, quantity: 6 }, "NATIVE", line)).toBe(
      200_000,
    );
  });
});
