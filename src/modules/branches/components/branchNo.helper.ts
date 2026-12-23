/** Bắt buộc, đúng 2 chữ số, khớp `BRANCH_NO_PATTERN` của API (phần `XX` của mã TK con). */
export const isBranchNoValid = (value: string) => /^\d{2}$/.test(value);

/** Chỉ gửi `branchNo` khi đổi, vì API khóa đổi khi chi nhánh đã có tài khoản con */
export const toBranchNoPayload = (
  value: string,
  current: string | null,
): { branchNo?: string } => (value === current ? {} : { branchNo: value });
