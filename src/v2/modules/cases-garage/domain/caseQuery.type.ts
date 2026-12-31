/** Tham số gửi lên `api/v2/cases-garage`. Các field JSON gửi dạng chuỗi. */
import type { GarageCaseOrigin } from "@/v2/core/cases-garage";

/**
 * Nhóm phiếu theo tab (KINDU-5733): `KGARA_OJ` = phiếu đồng bộ từ TK2 KGara (mã GN-*),
 * `REGULAR` = phiếu còn lại. Bỏ trống là mọi phiếu.
 */
export const GarageCaseSource = {
  REGULAR: "REGULAR",
  KGARA_OJ: "KGARA_OJ",
} as const;
export type GarageCaseSource =
  (typeof GarageCaseSource)[keyof typeof GarageCaseSource];

export interface CaseTableFilterParams {
  search?: string;
  /** `a,-b`. */
  sort?: string;
  /** YYYY-MM-DD, lọc theo ngày phát sinh. */
  date_from?: string;
  date_to?: string;
  origin?: GarageCaseOrigin;
  caseSource?: GarageCaseSource;
  column_filters?: string;
  column_search?: string;
  column_operators?: string;
  date_ranges?: string;
}

/** Dùng cho danh sách và danh sách phiếu cùng khách. */
export interface CaseListParams extends CaseTableFilterParams {
  page?: number;
  pageSize?: number;
  /** CSV, tối đa 10 cột. */
  summary_keys?: string;
}

export interface CaseColumnOptionsParams {
  column: string;
  search?: string;
  page?: number;
  pageSize?: number;
  /** JSON bộ lọc của các cột khác. */
  filters?: string;
  /** Từ khóa ô tìm kiếm của bảng: chỉ gợi ý giá trị của phiếu khớp từ khóa. */
  tableSearch?: string;
  caseSource?: GarageCaseSource;
}

export type CaseSyncScope = "all" | "cases" | "gross-profit" | "case-details";

export interface StartCaseSyncPayload {
  scope: CaseSyncScope;
  from?: string;
  to?: string;
  includeDetails?: boolean;
  forceDetails?: boolean;
  /** Chỉ đồng bộ các tài khoản KGara này (`["OJ"]` là TK2); bỏ trống là mọi tài khoản đang bật. */
  accountKeys?: string[];
}

export interface CaseSyncState {
  status: "idle" | "running" | "completed" | "failed";
  /** Tài khoản KGara đang được phép đồng bộ (`["OJ"]` khi chỉ bật TK2). */
  enabledAccounts?: string[];
  scope: CaseSyncScope | null;
  startedAt: string | null;
  finishedAt: string | null;
  totalBranches: number;
  completedBranches: number;
  currentBranch: { branchExternalId: string; accountKey: string } | null;
  totalChunks: number;
  completedChunks: number;
  currentChunk: { from: string; to: string } | null;
  failedChunks: {
    branchExternalId: string;
    accountKey: string;
    from: string;
    to: string;
    error: string;
  }[];
  accounts: { accountKey: string; ok: boolean; error?: string }[];
  results: {
    branchExternalId: string;
    accountKey: string;
    ok: boolean;
    error?: string;
  }[];
  message: string | null;
  /** Tên các chi nhánh KGara được nhắc tới trong trạng thái. */
  branches?: {
    branchExternalId: string;
    accountKey: string;
    name: string | null;
    code: string | null;
  }[];
}

export interface CaseExportPayload extends CaseTableFilterParams {
  mode: "by-period" | "by-current-filter";
  /** `profit` = báo cáo lợi nhuận chi tiết, chỉ theo kỳ; bỏ trống là bảng kê. */
  template?: "cases" | "profit";
  date_type?: "completion_date" | "case_date";
  /** Chỉ dùng cho `by-period`. */
  classification?: string;
  status?: "completed" | "all";
  /** Khóa tiếng Anh của cột sheet bảng kê; bỏ trống là bộ mặc định. */
  selectedColumns?: string[];
}
