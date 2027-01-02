/**
 * Nhóm đơn vị trên menu, trùng `BRANCH_UNIT_KEYS` của erp-api. Chi nhánh của từng nhóm chọn ở
 * Thiết lập > Chi nhánh, nên link của nhóm dùng `?branch=<khóa nhóm>` thay vì mã chi nhánh.
 */
export const V2_BRANCH_UNIT = {
  GARAGE: "garage",
  DAO_TRI: "dao-tri",
  LE_VAN_LUONG: "le-van-luong",
} as const;

export type V2BranchUnitKey =
  (typeof V2_BRANCH_UNIT)[keyof typeof V2_BRANCH_UNIT];
