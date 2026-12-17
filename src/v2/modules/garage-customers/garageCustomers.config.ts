import {
  createGarageCustomerKeys,
  garageCustomerViewVisibility,
  garageCustomersApi,
  type GarageCustomerModuleConfig,
} from "@/v2/core/garage-customers";
import { V2ErpResource } from "@/v2/shared/types";

/** Cấu hình ghép lõi họ garage-customers cho trang Khách hàng garage */
export const garageCustomersConfig: GarageCustomerModuleConfig = {
  api: garageCustomersApi,
  keys: createGarageCustomerKeys(["v2-garage-customer-profiles"]),
  tableId: "v2-garage-customer-profiles-table",
  permissionCollection: V2ErpResource.GARAGE_CUSTOMERS,
  requiredFields: ["name", "phoneLocal"],
  viewVisibility: garageCustomerViewVisibility,
};
