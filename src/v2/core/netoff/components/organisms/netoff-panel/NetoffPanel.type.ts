import type * as React from "react";
import type {
  NetoffAllocationItem,
  NetoffCandidate,
  NetoffDraftLine,
  NetoffLineInput,
  NetoffPartnerOverview,
  NetoffSource,
} from "../../../domain/types/netoff.types";
import type { NetoffAllocationListProps } from "../../molecules/netoff-allocation-list";

export interface NetoffPanelPartner {
  overview: NetoffPartnerOverview;
  /** Đề xuất phân bổ cũ nhất trước, do server tính. */
  proposal: NetoffDraftLine[];
  /** Link sang trang công nợ, do module cấp. */
  debtLink?: React.ReactNode;
}

export interface NetoffPanelProps {
  source: NetoffSource;
  items: NetoffAllocationItem[];
  candidates: NetoffCandidate[];
  loadingCandidates?: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  canUpdate: boolean;
  busy?: boolean;
  /** Trả false nếu server từ chối (giữ phiếu nháp để sửa). */
  onAllocate: (lines: NetoffLineInput[]) => Promise<boolean>;
  onReverse: NetoffAllocationListProps["onReverse"];
  onChangeAmount: NetoffAllocationListProps["onChangeAmount"];
  /** Có khi dòng tiền đã gắn đối tượng. */
  partner?: NetoffPanelPartner;
}
