import type { NetoffCandidate } from "../../../domain/types/netoff.types";

export interface NetoffCandidateListProps {
  candidates: NetoffCandidate[];
  loading?: boolean;
  selectedIds: string[];
  search: string;
  onSearchChange: (value: string) => void;
  onAdd: (candidate: NetoffCandidate) => void;
}
