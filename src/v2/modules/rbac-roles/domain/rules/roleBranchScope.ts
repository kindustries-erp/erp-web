type RawPermission = { resource: string; action: string; conditions?: unknown };

/** Chi nhánh được phép của từng tài nguyên; không có khóa hoặc mảng rỗng là toàn công ty. */
export type RoleBranchScope = Record<string, string[]>;

const BRANCH_KEY = "branchIds";

/**
 * Tài nguyên có dữ liệu dùng chung bảng giữa các chi nhánh và API đã lọc theo chi nhánh
 * (`@BranchScoped` phía erp-api). Chỉ các tài nguyên này mới chọn được chi nhánh trên ma trận.
 */
export const BRANCH_SCOPED_RESOURCES: ReadonlySet<string> = new Set([
  "employees",
  "attendance",
  "payroll",
  "social_insurance",
  "invoices",
  "invoice_debts",
  "bank_statements",
  "cash_statements",
  "journal_entries",
  "procurement_orders",
  "fixed_assets",
]);

const readBranchIds = (conditions: unknown): string[] => {
  const raw = (conditions as Record<string, unknown> | null | undefined)?.[
    BRANCH_KEY
  ];
  return Array.isArray(raw)
    ? raw.filter((v): v is string => typeof v === "string" && !!v)
    : [];
};

/** Đọc chi nhánh đang gán cho từng tài nguyên từ `conditions` (khóa `resource|action`). */
export function extractRoleBranchScope(
  conditions: Record<string, unknown>,
): RoleBranchScope {
  const scope: RoleBranchScope = {};
  for (const [key, value] of Object.entries(conditions)) {
    const resource = key.split("|")[0];
    if (!BRANCH_SCOPED_RESOURCES.has(resource)) continue;
    const ids = readBranchIds(value);
    if (!ids.length) continue;
    scope[resource] = [...new Set([...(scope[resource] ?? []), ...ids])];
  }
  return scope;
}

/**
 * Ghi chi nhánh đã chọn vào mọi dòng quyền của tài nguyên dùng chung bảng. Chi nhánh áp cho cả
 * tài nguyên (mọi action cùng phạm vi), nên một dòng không thể rộng hơn dòng khác.
 */
export function applyRoleBranchScope<T extends RawPermission>(
  permissions: T[],
  scope: RoleBranchScope,
): T[] {
  return permissions.map((p) => {
    if (!BRANCH_SCOPED_RESOURCES.has(p.resource)) return p;
    const next: Record<string, unknown> = {
      ...((p.conditions ?? {}) as Record<string, unknown>),
    };
    delete next[BRANCH_KEY];
    const ids = scope[p.resource] ?? [];
    if (ids.length) next[BRANCH_KEY] = ids;
    const out: RawPermission = { resource: p.resource, action: p.action };
    if (Object.keys(next).length) out.conditions = next;
    return out as T;
  });
}

/** Còn quyền trên tài nguyên dùng chung bảng mà chưa giới hạn chi nhánh, tức là đang mở toàn công ty. */
export const hasUnscopedPermission = (
  permissions: readonly RawPermission[],
  scope: RoleBranchScope,
): boolean =>
  permissions.some(
    ({ resource }) =>
      BRANCH_SCOPED_RESOURCES.has(resource) && !scope[resource]?.length,
  );

export function areRoleBranchScopesEqual(
  a: RoleBranchScope,
  b: RoleBranchScope,
): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const key of keys) {
    const left = [...(a[key] ?? [])].sort();
    const right = [...(b[key] ?? [])].sort();
    if (left.length !== right.length || left.some((v, i) => v !== right[i])) {
      return false;
    }
  }
  return true;
}

/** Cùng một danh sách chi nhánh cho mọi tài nguyên dùng chung bảng; trống là toàn công ty. */
export const uniformRoleBranchScope = (branchIds: string[]): RoleBranchScope =>
  branchIds.length
    ? Object.fromEntries(
        [...BRANCH_SCOPED_RESOURCES].map((resource) => [resource, branchIds]),
      )
    : {};
