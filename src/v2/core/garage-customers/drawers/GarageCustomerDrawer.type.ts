import type { GarageCustomerModuleConfig } from "../garage-customers.config.type";
import type { GarageCustomerRecord } from "../domain/garageCustomer";

/** Tab của drawer khách garage. Tạo mới chỉ có tab Thông tin. */
export enum GarageCustomerDrawerTab {
  INFO = "info",
  VEHICLES = "vehicles",
  HISTORY = "history",
  DEBT = "debt",
}

export interface GarageCustomerDrawerProps {
  open: boolean;
  mode: "view" | "edit";
  /** `null` là tạo mới */
  recordId: string | null;
  canUpdate: boolean;
  config: GarageCustomerModuleConfig;
  onClose: () => void;
  /** Gọi sau khi tạo mới (thay cho đóng), để nơi mở drawer nhận khách vừa tạo */
  onCreated?: (customer: GarageCustomerRecord) => void;
  /** Mở phiếu dịch vụ từ tab Lịch sử phiếu */
  onOpenCase?: (caseId: string) => void;
}
