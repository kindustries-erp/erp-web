import { useGarageCustomerListController } from "@/v2/core/garage-customers";
import { garageCustomersConfig } from "../garageCustomers.config";

/** Trạng thái trang Khách hàng garage: logic nằm ở lõi, module chỉ truyền cấu hình */
export function useGarageCustomersPage() {
  return useGarageCustomerListController(garageCustomersConfig);
}

export type GarageCustomersPageState = ReturnType<
  typeof useGarageCustomersPage
>;
