import type { V2PaginationMeta } from "@/v2/shared/types/v2-pagination";

export type GarageStatementSource = "BANK" | "CASH";

/** Dòng sao kê hoặc sổ quỹ nhìn từ một phiếu thu chi garage. */
export interface GarageStatementLine {
  id: string;
  voucherCode: string;
  sourceType: GarageStatementSource;
  transDate: string | null;
  amount: number;
  /** Phần chưa có phiếu garage nào khác dùng. */
  remainingAmount: number;
  correspondentName: string | null;
  description: string | null;
}

export interface GarageStatementCandidate extends GarageStatementLine {
  isMatch: boolean;
  /** Còn đủ tiền để gắn phiếu. */
  selectable: boolean;
}

export interface GarageStatementLinkDto {
  linked: boolean;
  /** Null khi chưa gắn, dòng đã xóa, hoặc không có quyền xem nguồn của dòng. */
  line: GarageStatementLine | null;
  /** Nguồn tiền được xem; rỗng thì không gắn, gỡ được. */
  sources: GarageStatementSource[];
  suggestionCount: number;
  /** Phiếu chi theo đơn mua: gắn thì dòng tiền hạch toán thay phiếu. */
  affectsPosting: boolean;
}

export interface GarageStatementCandidatesQuery {
  search: string;
  page: number;
  pageSize: number;
}

export interface GarageStatementCandidatesDto {
  items: GarageStatementCandidate[];
  pagination: V2PaginationMeta;
}
