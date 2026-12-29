import { describe, expect, it } from "vitest";
import {
  allocationError,
  defaultMonth,
  emptyOpeningForm,
  monthLabel,
  monthlyPreview,
  validateAssetUse,
  validateOpening,
  type AssetUseForm,
} from "./fixedAssets.rules";

const use: AssetUseForm = {
  name: "Máy nén",
  categoryId: "c",
  inUseDate: "2027-01-05",
  months: 36,
  holderName: "",
  location: "",
  serialNo: "",
  note: "",
  expenseAccountId: null,
  allocations: [],
};
const opening = {
  ...emptyOpeningForm("b"),
  name: "Xe nâng",
  categoryId: "c",
  originalCost: 1000,
  months: 10,
  openingMonths: 4,
  openingAccumulated: 400,
  inUseDate: "2026-08-15",
};

describe("fixedAssets.rules", () => {
  it("kỳ mặc định không sớm hơn 01/2027", () => {
    expect(defaultMonth(new Date(2026, 11, 26))).toBe("2027-01");
    expect(defaultMonth(new Date(2027, 4, 1))).toBe("2027-05");
    expect(monthLabel("2027-05-01")).toBe("05/2027");
    expect(monthlyPreview(1000, 3)).toBe(333);
    expect(monthlyPreview(1000, null)).toBeNull();
  });

  it("tỷ lệ chia: mỗi chi nhánh một dòng, tổng đúng 100, cho phép số lẻ", () => {
    const row = (branchId: string, percent: number) => ({ branchId, percent });
    expect(allocationError([])).toBeNull();
    expect(
      allocationError([row("a", 33.333), row("b", 33.333), row("c", 33.334)]),
    ).toBeNull();
    expect(allocationError([row("a", 60), row("b", 30)])).toBe(
      "allocationTotal",
    );
    expect(allocationError([row("a", 50), row("a", 50)])).toBe(
      "allocationDuplicate",
    );
    expect(allocationError([row("", 100)])).toBe("allocationEmpty");
  });

  it("đưa vào dùng: công cụ tối đa 36 tháng, sửa mô tả thì không đòi ngày", () => {
    expect(validateAssetUse(use, "TOOL", true)).toEqual({});
    expect(validateAssetUse({ ...use, months: 37 }, "TOOL", true).months).toBe(
      "toolMonths",
    );
    expect(
      validateAssetUse({ ...use, months: 37 }, "FIXED_ASSET", true),
    ).toEqual({});
    expect(
      validateAssetUse({ ...use, inUseDate: null }, "TOOL", false),
    ).toEqual({});
  });

  it("đầu kỳ: chặn ngày từ 2027 và số đã trích không khớp", () => {
    expect(validateOpening(opening, "FIXED_ASSET")).toEqual({});
    const bad = (patch: Partial<typeof opening>) =>
      validateOpening({ ...opening, ...patch }, "FIXED_ASSET");
    expect(bad({ inUseDate: "2027-01-01" }).inUseDate).toBe("openingDate");
    expect(bad({ openingAccumulated: 1001 }).openingAccumulated).toBe(
      "openingOverCost",
    );
    expect(bad({ openingMonths: 0 }).openingAccumulated).toBe(
      "openingNeedsMonths",
    );
    expect(bad({ openingMonths: 10 }).openingAccumulated).toBe(
      "openingMustBeFull",
    );
    expect(bad({ openingMonths: 11 }).openingMonths).toBe("openingOverMonths");
  });
});
