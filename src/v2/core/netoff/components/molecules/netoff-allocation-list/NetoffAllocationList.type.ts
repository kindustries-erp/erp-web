import type { NetoffAllocationItem } from "../../../domain/types/netoff.types";

export interface NetoffAllocationListProps {
  items: NetoffAllocationItem[];
  canUpdate: boolean;
  busy?: boolean;
  onReverse: (allocationId: string) => void;
  /** Đổi số = đảo dòng cũ và ghi mới; trả false nếu server từ chối. */
  onChangeAmount: (
    item: NetoffAllocationItem,
    amount: number,
  ) => Promise<boolean>;
}
