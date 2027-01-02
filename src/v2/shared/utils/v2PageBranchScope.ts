/** Chi nhánh đủ để nhận diện từ URL: mã (PQ) và mã số chi nhánh (01). */
export interface V2BranchScopeOption {
  id: string;
  code: string;
  name: string;
  branchNo?: string | null;
  /** Nhóm đơn vị đang gắn với chi nhánh (`garage`, `dao-tri`…), chọn ở Thiết lập > Chi nhánh. */
  unitKeys?: string[];
}

export interface V2PageBranchScope {
  id: string;
  label: string;
}

/** Header API đọc để lọc theo chi nhánh, và cờ lọc chặt (không kèm bản ghi chưa gán chi nhánh). */
export const V2_BRANCH_HEADER = "x-erp-branch-id";
export const V2_BRANCH_STRICT_HEADER = "x-erp-branch-strict";
/** Giá trị của cờ lọc chặt cho request cần đủ dữ liệu dù trang đang khóa chi nhánh. */
export const V2_BRANCH_UNSCOPED = "0";

/**
 * API dùng chung bảng giữa các chi nhánh. Chỉ các đường dẫn này nhận header chi nhánh của trang,
 * để request của shell (thông báo, duyệt…) và của module khác không bị lọc theo.
 */
export const V2_BRANCH_SCOPED_API_PREFIXES: readonly string[] = [
  "/api/v2/employees",
  "/api/v2/invoices",
  "/api/v2/invoice-debts-finance",
  "/api/v2/cashflow-vouchers-management",
  "/api/v2/journal-entries-finance",
  "/api/v2/financial-statements-finance",
  "/api/v2/procurement-orders-erp",
  "/api/v2/fixed-assets-finance",
  "/api/v2/attendance-management",
  "/api/v2/payroll-finance",
  "/api/v2/social-insurance-finance",
  // Danh sách chi nhánh: ô lọc cột và ô chọn chi nhánh của trang chỉ còn chi nhánh đang khóa.
  "/api/v2/branches",
];

export const isV2BranchScopedRequest = (url: string | undefined): boolean => {
  if (!url) return false;
  const path = url.replace(/^https?:\/\/[^/]+/, "").split("?")[0];
  return V2_BRANCH_SCOPED_API_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );
};

const norm = (value: string | null | undefined) =>
  (value ?? "").trim().toLocaleUpperCase("vi");

/**
 * Chi nhánh ứng với `?branch=`. Ưu tiên khóa nhóm đơn vị (`garage`), rồi tới mã kèm số (`ĐT02`, link cũ),
 * mã (`ĐT`) hoặc id. Không khớp thì trả null: trang báo không tìm thấy, không hiện toàn công ty.
 */
export function resolveV2PageBranchScope(
  branches: readonly V2BranchScopeOption[],
  param: string | null | undefined,
): V2PageBranchScope | null {
  const wanted = norm(param);
  if (!wanted) return null;
  const found =
    branches.find((b) => b.unitKeys?.some((key) => norm(key) === wanted)) ??
    branches.find(
      (b) =>
        norm(`${b.code}${b.branchNo ?? ""}`) === wanted ||
        norm(b.code) === wanted ||
        b.id === param,
    );
  return found
    ? { id: found.id, label: `${found.code} · ${found.name}` }
    : null;
}

interface BranchGrant {
  collection: string;
  branchIds?: string[];
}

/** Chi nhánh mà quyền trên `collection` bị giới hạn; mảng rỗng là không giới hạn. */
export function restrictedV2BranchIds(
  permissions: readonly BranchGrant[],
  collection: string | undefined,
): string[] {
  if (!collection) return [];
  return permissions.find((p) => p.collection === collection)?.branchIds ?? [];
}

/**
 * Chi nhánh trang phải khóa: theo `?branch=` nếu được phép, còn người bị giới hạn chi nhánh
 * thì luôn về chi nhánh của mình (API cũng ép như vậy).
 */
export function pickV2PageBranchId(
  fromUrl: string | null,
  allowed: readonly string[],
): string | null {
  if (!allowed.length) return fromUrl;
  return fromUrl && allowed.includes(fromUrl) ? fromUrl : allowed[0];
}
