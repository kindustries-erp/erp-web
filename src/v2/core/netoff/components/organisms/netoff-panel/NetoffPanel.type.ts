import type {
  NetoffAllocationItem,
  NetoffCandidate,
  NetoffLineInput,
  NetoffSource,
} from "../../../domain/types/netoff.types";
import type { NetoffAllocationListProps } from "../../molecules/netoff-allocation-list";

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
}
