/** Trống (chưa đặt) hoặc đúng 2 chữ số, khớp `BRANCH_NO_PATTERN` của API */
export const isBranchNoValid = (value: string) =>
  value === "" || /^\d{2}$/.test(value);

/** Chỉ gửi `branchNo` khi đổi, vì API khóa đổi khi chi nhánh đã có tài khoản con */
export const toBranchNoPayload = (
  value: string,
  current: string | null,
): { branchNo?: string | null } =>
  (value || null) === current ? {} : { branchNo: value || null };
