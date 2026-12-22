import { V2ErpResource } from "@/v2/shared/types";
import { useV2GarageDefaultBranchQuery } from "@/v2/shared/hooks/useV2GarageDefaultBranchQuery";
import {
  ProcurementOrderDrawer,
  type ProcurementDrawerProps,
} from "@/v2/core/procurement";

/** Drawer đơn mua garage: ghép cấu hình garage vào core và điền sẵn chi nhánh mặc định khi tạo mới. */
export function GarageProcurementOrderDrawer(props: ProcurementDrawerProps) {
  const branch = useV2GarageDefaultBranchQuery(props.open && !props.documentId);
  return (
    <ProcurementOrderDrawer
      {...props}
      branchOptional
      invoicePicker
      itemCodeRequired
      defaultBranch={branch.data}
      requestPickerCollection={V2ErpResource.GARAGE_PROCUREMENT_REQUESTS}
    />
  );
}
