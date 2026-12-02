import { describe, expect, it } from "vitest";
import {
  caseCategoryLabel,
  isCaseClassificationLocked,
  isCaseDebtRuleLocked,
  selectableCaseCategories,
} from "./garageCaseClassification.helper";
import { CATEGORIES, caseItem } from "./mocks/garageCaseColumns.fixture";

const unclassified = { categoryId: null, classification: null };

describe("phân loại phiếu dịch vụ", () => {
  it("tên theo ngôn ngữ; mã cũ OJ_NGOAI quy về OJ", () => {
    expect(caseCategoryLabel(caseItem(), CATEGORIES, "en")).toBe(
      "Sửa chữa chung EN",
    );
    expect(
      caseCategoryLabel(
        caseItem({ ...unclassified, classification: "OJ_NGOAI" }),
        CATEGORIES,
        "vi",
      ),
    ).toBe("Xe ngoài");
  });

  it("không khớp danh mục thì giữ mã; trống là chưa phân loại", () => {
    expect(
      caseCategoryLabel(
        caseItem({ categoryId: null, classification: "MA_LA" }),
        CATEGORIES,
        "vi",
      ),
    ).toBe("MA_LA");
    expect(
      caseCategoryLabel(caseItem(unclassified), CATEGORIES, "vi"),
    ).toBeNull();
  });

  it("chỉ cho chọn danh mục đang bật, bỏ mã cũ", () => {
    expect(selectableCaseCategories(CATEGORIES).map((c) => c.id)).toEqual([
      "c1",
      "c2",
    ]);
  });

  it("khóa phân loại theo tài khoản OJ; khóa cờ công nợ theo phiếu OJ", () => {
    expect(isCaseClassificationLocked({ accountKey: "OJ" })).toBe(true);
    expect(isCaseClassificationLocked({ accountKey: "MAIN" })).toBe(false);
    expect(isCaseDebtRuleLocked({ ojHasInvoice: false })).toBe(true);
    expect(isCaseDebtRuleLocked({ ojHasInvoice: null })).toBe(false);
  });
});
