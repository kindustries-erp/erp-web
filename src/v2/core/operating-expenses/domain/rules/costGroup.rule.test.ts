import { describe, expect, it } from "vitest";
import { OpexCostGroup } from "../types/operatingExpense.types";
import {
  isAutoCommissionCategory,
  isAutoDepreciation,
  OPEX_CATEGORY_PRESETS,
  resolveCostGroup,
  selectableCategoryKeys,
} from "./costGroup.rule";

describe("costGroup.rule", () => {
  it("suy nhóm theo bảng chuẩn, cùng thứ tự ưu tiên với API", () => {
    expect(resolveCostGroup("NHAN_SU")).toBe(OpexCostGroup.OPEX);
    expect(resolveCostGroup("VAT_TU_TIEU_HAO")).toBe(OpexCostGroup.COGS);
    expect(resolveCostGroup("HHBH")).toBe(OpexCostGroup.COMMISSION);
    expect(resolveCostGroup("LAI_VAY")).toBe(OpexCostGroup.FINANCIAL);
  });

  it("khớp chuỗi con tài chính; key lạ hoặc rỗng là OPEX", () => {
    expect(resolveCostGroup("PHI_LAI_VAY_NGAN_HAN")).toBe(
      OpexCostGroup.FINANCIAL,
    );
    expect(resolveCostGroup("X_TAI_CHINH_Y")).toBe(OpexCostGroup.FINANCIAL);
    expect(resolveCostGroup("KEY_LA")).toBe(OpexCostGroup.OPEX);
    expect(resolveCostGroup(null)).toBe(OpexCostGroup.OPEX);
  });

  it("mọi key preset suy ngược đúng nhóm của nó", () => {
    for (const [group, keys] of Object.entries(OPEX_CATEGORY_PRESETS)) {
      keys.forEach((k) => expect(resolveCostGroup(k)).toBe(group));
    }
  });

  it("bỏ hoa hồng tự tính khỏi danh mục chọn tay", () => {
    expect(isAutoCommissionCategory("HOA_HONG_SALE")).toBe(true);
    expect(isAutoCommissionCategory("HOA_HONG_KHAC")).toBe(false);
    expect(selectableCategoryKeys(OpexCostGroup.COMMISSION)).toEqual([
      "HOA_HONG_KHAC",
      "HHBH",
    ]);
  });

  it("khấu hao thôi nhập tay từ 2027, các năm trước giữ nguyên", () => {
    expect(isAutoDepreciation("KHAU_HAO", 2027)).toBe(true);
    expect(isAutoDepreciation("KHAU_HAO", 2026)).toBe(false);
    expect(isAutoDepreciation("NHAN_SU", 2027)).toBe(false);
  });
});
