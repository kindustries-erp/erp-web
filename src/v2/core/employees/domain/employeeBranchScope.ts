/** Chi nhánh đủ để nhận diện từ URL: mã (PQ) và mã số chi nhánh (01). */
export interface EmployeeBranchScopeOption {
  id: string;
  code: string;
  name: string;
  branchNo?: string | null;
}

export interface EmployeeBranchScope {
  id: string;
  label: string;
}

const norm = (value: string | null | undefined) =>
  (value ?? "").trim().toLocaleUpperCase("vi");

/**
 * Chi nhánh ứng với `?branch=` của trang nhân sự. Nhận mã kèm số (`PQ01`, cách sơ đồ công ty
 * gọi đơn vị con), mã (`PQ`) hoặc id. Không khớp thì trả null: trang hiện toàn công ty.
 */
export function resolveEmployeeBranchScope(
  branches: readonly EmployeeBranchScopeOption[],
  param: string | null | undefined,
): EmployeeBranchScope | null {
  const wanted = norm(param);
  if (!wanted) return null;
  const found = branches.find(
    (b) =>
      norm(`${b.code}${b.branchNo ?? ""}`) === wanted ||
      norm(b.code) === wanted ||
      b.id === param,
  );
  return found
    ? { id: found.id, label: `${found.code} · ${found.name}` }
    : null;
}
