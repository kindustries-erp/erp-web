import type { NetoffHistoryItem } from "../../../domain/types/netoff.types";

export interface NetoffHistoryListProps {
  items: NetoffHistoryItem[];
  loading?: boolean;
}
