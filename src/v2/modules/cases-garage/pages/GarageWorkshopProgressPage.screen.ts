import { useGarageWorkshopProgress } from "../hooks/useGarageWorkshopProgress";
import { useGarageWorkshopTracking } from "../hooks/useGarageWorkshopTracking";
import { useWorkshopStatusChange } from "../hooks/useWorkshopStatusChange";
import { useWorkshopUrlScope } from "../hooks/useWorkshopUrlFilters";

/**
 * Trạng thái dùng chung của màn tiến độ xưởng (trang riêng và tab trong trang gộp):
 * dữ liệu board, thêm/bỏ xe, đổi trạng thái và phạm vi chi nhánh (nằm trên URL).
 */
export function useGarageWorkshopScreen(branchId?: string) {
  const [scope, setScope] = useWorkshopUrlScope();
  // "Tất cả chi nhánh": không gửi chi nhánh khi đọc và sửa; xe tạo mới vẫn gắn chi nhánh shell.
  const scopedBranchId = scope === "all" ? undefined : branchId;
  const vm = useGarageWorkshopProgress(scopedBranchId);
  const tr = useGarageWorkshopTracking(scopedBranchId, vm.openById, branchId);
  const sc = useWorkshopStatusChange(vm.moveStatus);
  return { vm, tr, sc, scope, setScope };
}

export type GarageWorkshopScreen = ReturnType<typeof useGarageWorkshopScreen>;
