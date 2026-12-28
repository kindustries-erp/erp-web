import type * as React from "react";
import type { NetoffDraft } from "./NetoffPanel.hook";
import type { NetoffPerspective } from "../../../netoffText.hook";
import type {
  NetoffAllocationItem,
  NetoffCandidate,
  NetoffDraftLine,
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
  /** `target`: đứng từ hóa đơn, `source` là hóa đơn và ứng viên là dòng tiền. */
  perspective?: NetoffPerspective;
  source: NetoffSource;
  /** Số tiền, đã cấn, còn lại đã có ở cột phải của drawer. */
  hideAmounts?: boolean;
  items: NetoffAllocationItem[];
  candidates: NetoffCandidate[];
  loadingCandidates?: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  canUpdate: boolean;
  busy?: boolean;
  /** Từ `useNetoffDraft`; nút cấn trừ do người gọi đặt và gọi `draft.setConfirming(true)`. */
  draft: NetoffDraft;
  onReverse: NetoffAllocationListProps["onReverse"];
  onChangeAmount: NetoffAllocationListProps["onChangeAmount"];
  /** Có khi dòng tiền đã gắn đối tượng. */
  partner?: NetoffPanelPartner;
}
