import type { FlowBalance } from "@/v2/shared/api/flowResult";

export type V2FlowBalancesColumn =
  | "document"
  | "total"
  | "used"
  | "adding"
  | "remaining";

export interface V2FlowBalancesProps {
  /** `balances` của `FlowResult`. */
  balances: FlowBalance[];
  /** Tiền (mặc định, có "đ") hoặc số lượng. */
  unit?: "amount" | "quantity";
  /** Đổi tên cột theo nghiệp vụ, ví dụ `{ total: "Đặt", used: "Đã nhận" }`. */
  labels?: Partial<Record<V2FlowBalancesColumn, string>>;
  /** Nhãn loại chứng từ theo `ref.type`, hiện dưới mã khi bảng có nhiều loại. */
  typeLabels?: Record<string, string>;
  maxHeight?: string;
}
