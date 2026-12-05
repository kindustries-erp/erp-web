import type { GarageCustomerApi } from "../../../api/garageCustomerApi.type";
import type { GarageCustomerRecord } from "../../../domain/garageCustomer";

export enum CustomerPhoneStatus {
  /** Chưa đủ 9 số. */
  INCOMPLETE = "incomplete",
  /** Đủ số, đang tra. */
  CHECKING = "checking",
  /** Đã gắn khách có sẵn. */
  EXISTING = "existing",
  /** Đủ số, chưa có khách: lưu phiếu sẽ tạo khách. */
  NEW = "new",
}

export interface CustomerPhoneFieldProps {
  /** 9 số thuê bao sau `+84` (đang gõ có thể ít hơn). */
  phoneLocal: string;
  /** Khách đang gắn trên form (null khi chưa có/khách mới). */
  customerId: string | null;
  /** Mã khách đang gắn, để hiển thị nhãn "Khách cũ". */
  customerCode?: string | null;
  /** Người dùng gõ số khác: form phải bỏ khách đang gắn. */
  onPhoneChange: (local: string) => void;
  /** Chọn gợi ý hoặc tra đúng số ra khách: form điền khách. */
  onCustomerResolved: (customer: GarageCustomerRecord) => void;
  label: string;
  required?: boolean;
  /** Hiện lỗi (ví dụ bấm lưu khi chưa đủ số). */
  showError?: boolean;
  disabled?: boolean;
  /** Thay API khi test. */
  api?: Pick<GarageCustomerApi, "suggest" | "lookup">;
  className?: string;
}
