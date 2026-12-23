import { describe, expect, it } from "vitest";
import {
  buildGarageCaseCreatePayload,
  createNewGarageCaseEntryDraft,
  validateGarageCaseEntryDraft,
  type GarageCaseEntryDraft,
} from "./garageCaseEntryDraft.helper";
import {
  createNewGarageCaseLineDraft,
  isBlankGarageCaseLine,
} from "./garageCaseEntryLines.helper";
import {
  applyGarageCaseTaxRate,
  findGarageCaseTaxErrorLines,
  garageCaseCommonTaxRate,
  garageCaseNewLineTaxRate,
  shouldAskGarageCaseTax,
} from "./garageCaseEntryTax.helper";

const NATIVE = { origin: "NATIVE" } as const;
const KGARA = { origin: "KGARA_SYNC" } as const;

/** Mỗi phần tử là thuế suất của một dòng có tên. */
const draftOf = (
  rates: (number | null)[],
  quote: Partial<GarageCaseEntryDraft["quote"]> = {},
): GarageCaseEntryDraft => {
  const draft = createNewGarageCaseEntryDraft();
  return {
    ...draft,
    quote: { ...draft.quote, ...quote },
    lines: rates.map((rate, i) => ({
      ...createNewGarageCaseLineDraft(i + 1, "DV", rate),
      productName: `Dòng ${i + 1}`,
      unitPrice: 1_000,
    })),
  };
};
const on = { wantsInvoice: true };
const insured = { wantsInvoice: true, isInsuranceVehicle: true };

describe("dòng sai thuế khi xuất hóa đơn", () => {
  it("thiếu hoặc 0% là sai; không xuất hóa đơn hay phiếu KGara thì không bắt", () => {
    expect(findGarageCaseTaxErrorLines(draftOf([8, null, 0], on))).toEqual([
      "new-2",
      "new-3",
    ]);
    expect(findGarageCaseTaxErrorLines(draftOf([null]), NATIVE)).toEqual([]);
    expect(findGarageCaseTaxErrorLines(draftOf([null], on), KGARA)).toEqual([]);
  });

  it("nhiều mức: phiếu thường được, xe bảo hiểm báo dòng khác mức chung", () => {
    expect(findGarageCaseTaxErrorLines(draftOf([8, 10, 8], on))).toEqual([]);
    expect(findGarageCaseTaxErrorLines(draftOf([8, 10, 8], insured))).toEqual([
      "new-2",
    ]);
  });

  it("chặn lưu; lần lưu không đụng giá thì bỏ qua", () => {
    const draft = draftOf([null], on);
    expect(validateGarageCaseEntryDraft(draft, NATIVE)?.taxLines).toEqual([
      "new-1",
    ]);
    expect(
      validateGarageCaseEntryDraft(draft, NATIVE, false)?.taxLines,
    ).toBeUndefined();
  });
});

describe("hỏi thuế suất khi bật", () => {
  const ask = (
    draft: GarageCaseEntryDraft,
    quote: Partial<GarageCaseEntryDraft["quote"]>,
    record: typeof NATIVE | typeof KGARA = NATIVE,
  ) => shouldAskGarageCaseTax(draft, { ...draft.quote, ...quote }, record);

  it("bật xuất hóa đơn hoặc xe bảo hiểm khi còn dòng thiếu thuế thì hỏi", () => {
    expect(ask(draftOf([null]), on)).toBe(true);
    expect(ask(draftOf([8, null]), insured)).toBe(true);
    expect(ask(draftOf([8, 10], on), insured)).toBe(true);
    expect(ask(createNewGarageCaseEntryDraft(), on)).toBe(true);
  });

  it("đủ thuế, đang bật sẵn, tắt đi hoặc phiếu KGara thì không hỏi", () => {
    expect(ask(draftOf([8, 10]), on)).toBe(false);
    expect(ask(draftOf([null], on), { discountRate: 5 })).toBe(false);
    expect(ask(draftOf([null], on), { wantsInvoice: false })).toBe(false);
    expect(ask(draftOf([null]), on, KGARA)).toBe(false);
  });
});

describe("áp thuế suất", () => {
  it("ghi mọi dòng; dòng trống đã có thuế vẫn là dòng trống, không gửi lên", () => {
    const draft = createNewGarageCaseEntryDraft();
    const lines = applyGarageCaseTaxRate(draft.lines, 8);
    expect(lines.map((l) => l.taxRate)).toEqual([8]);
    expect(isBlankGarageCaseLine(lines[0])).toBe(true);
    expect(
      buildGarageCaseCreatePayload({ ...draft, lines }).services,
    ).toBeUndefined();
    expect(applyGarageCaseTaxRate([], 8)).toHaveLength(1);
  });

  it("dòng thêm sau lấy mức dùng nhiều nhất", () => {
    expect(garageCaseCommonTaxRate(draftOf([10, 8, 8, null]).lines)).toBe(8);
    expect(garageCaseNewLineTaxRate(draftOf([10, 8, 8], on), NATIVE)).toBe(8);
    expect(garageCaseNewLineTaxRate(draftOf([8]), NATIVE)).toBeNull();
    expect(garageCaseNewLineTaxRate(draftOf([8], on), KGARA)).toBeNull();
  });
});
