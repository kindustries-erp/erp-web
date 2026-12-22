import { useQueryClient } from "@tanstack/react-query";

import {
  createGarageCustomerKeys,
  garageCustomerPhoneKeys,
  garageCustomersApi,
  garageCustomerViewVisibility,
  GarageCustomerDrawer,
  type GarageCustomerFormValue,
  type GarageCustomerModuleConfig,
  type GarageCustomerRecord,
} from "@/v2/core/garage-customers";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";

/** Drawer tạo khách từ phiếu dùng client khách garage chung, khóa cache riêng. */
const CASE_CUSTOMER_CONFIG: GarageCustomerModuleConfig = {
  api: garageCustomersApi,
  keys: createGarageCustomerKeys(["v2-garage-case-customers"]),
  tableId: "v2-garage-case-customers",
  permissionCollection: V2ErpResource.GARAGE_CUSTOMERS,
  requiredFields: ["name", "phoneLocal"],
  viewVisibility: garageCustomerViewVisibility,
};

/** Có quyền tạo khách garage (ẩn nút + khi không có). */
export const useCanCreateGarageCaseCustomer = () =>
  useV2HasPermission({
    collection: V2ErpResource.GARAGE_CUSTOMERS,
    action: V2ErpAction.CREATE,
  });

export interface GarageCaseCustomerCreateDrawerProps {
  /** Điền sẵn (loại khách, tên đang gõ, SĐT). */
  initialForm: Partial<GarageCustomerFormValue>;
  onClose: () => void;
  /** Tạo xong: nơi mở drawer gắn khách vừa tạo vào phiếu. */
  onCreated: (customer: GarageCustomerRecord) => void;
}

/**
 * Form tạo khách garage mở từ nút + của phiếu (Khách hàng, Bên bảo hiểm). Mount khi mở, tạo xong làm mới
 * gợi ý khách để ô chọn thấy ngay bản ghi mới.
 */
export function GarageCaseCustomerCreateDrawer({
  initialForm,
  onClose,
  onCreated,
}: GarageCaseCustomerCreateDrawerProps) {
  const queryClient = useQueryClient();
  return (
    <GarageCustomerDrawer
      open
      mode="edit"
      recordId={null}
      canUpdate
      config={CASE_CUSTOMER_CONFIG}
      initialForm={initialForm}
      onClose={onClose}
      onCreated={(customer) => {
        void queryClient.invalidateQueries({
          queryKey: garageCustomerPhoneKeys.all,
        });
        onCreated(customer);
      }}
    />
  );
}
