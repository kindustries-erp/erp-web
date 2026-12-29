import { OpexCostGroup } from "../types/operatingExpense.types";

/** Danh mục chi phí chuẩn theo nhóm. Cùng bảng với API (`rules/cost-group.rules.ts`). */
export const OPEX_CATEGORY_PRESETS: Readonly<
  Record<OpexCostGroup, readonly string[]>
> = {
  [OpexCostGroup.OPEX]: [
    "NHAN_SU",
    "THUE_MAT_BANG",
    "DIEN_NUOC",
    "BAO_TRI",
    "KHAU_HAO",
    "KHAC",
  ],
  [OpexCostGroup.COGS]: [
    "HOA_HONG_TRUC_TIEP",
    "CHI_PHI_TRUC_TIEP_KHAC",
    "VAT_TU_TIEU_HAO",
    "CHI_NGOAI_PHIEU_DV",
  ],
  [OpexCostGroup.COMMISSION]: [
    "HOA_HONG_SALE",
    "HOA_HONG_DV",
    "HOA_HONG_KHAC",
    "HHBH",
  ],
  [OpexCostGroup.FINANCIAL]: [
    "LAI_VAY",
    "CHI_PHI_TAI_CHINH",
    "CHI_PHI_TAI_CHINH_KHAC",
    "PHI_TAI_CHINH",
  ],
};

export const OPEX_COST_GROUPS: readonly OpexCostGroup[] = [
  OpexCostGroup.OPEX,
  OpexCostGroup.COGS,
  OpexCostGroup.COMMISSION,
  OpexCostGroup.FINANCIAL,
];

/** Hoa hồng do hệ thống tự tính từ P&L: không tạo hay sửa tay. */
export const AUTO_COMMISSION_CATEGORY_KEYS: readonly string[] = [
  "HOA_HONG_SALE",
  "HOA_HONG_DV",
];

export const isAutoCommissionCategory = (key?: string | null) =>
  !!key && AUTO_COMMISSION_CATEGORY_KEYS.includes(key);

/** Nhóm chi phí của một `categoryKey`; thứ tự ưu tiên giống API: COGS, hoa hồng, tài chính, còn lại OPEX. */
export function resolveCostGroup(categoryKey?: string | null): OpexCostGroup {
  const key = (categoryKey ?? "").trim();
  if (OPEX_CATEGORY_PRESETS.COGS.includes(key)) return OpexCostGroup.COGS;
  if (OPEX_CATEGORY_PRESETS.COMMISSION.includes(key))
    return OpexCostGroup.COMMISSION;
  if (
    OPEX_CATEGORY_PRESETS.FINANCIAL.includes(key) ||
    key.includes("TAI_CHINH") ||
    key.includes("LAI_VAY")
  )
    return OpexCostGroup.FINANCIAL;
  return OpexCostGroup.OPEX;
}

/** Từ kỳ 01/2027 khấu hao lấy từ sổ tài sản, không nhập tay (giống API). */
export const DEPRECIATION_CATEGORY_KEY = "KHAU_HAO";
export const AUTO_DEPRECIATION_FROM_YEAR = 2027;

export const isAutoDepreciation = (
  key: string | null | undefined,
  periodYear: number,
) =>
  key === DEPRECIATION_CATEGORY_KEY &&
  periodYear >= AUTO_DEPRECIATION_FROM_YEAR;

/** Danh mục được chọn khi tạo/sửa tay (bỏ hoa hồng tự tính). */
export const selectableCategoryKeys = (group: OpexCostGroup) =>
  OPEX_CATEGORY_PRESETS[group].filter((k) => !isAutoCommissionCategory(k));
