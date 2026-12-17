import { useQuery } from "@tanstack/react-query";
import { ReceptionStatus } from "@/v2/core/vehicle-receptions";
import { vehicleReceptionsGarageApi as api } from "../vehicleReceptionsGarageApi";
import { receptionKeys } from "./useVehicleReceptionQueries";

/**
 * Phiếu tiếp nhận đang gắn với phiếu dịch vụ (tối đa một phiếu chưa hủy); không có thì `null`.
 * Khóa nằm dưới `lists()` nên mọi lệnh ghi của phiếu tiếp nhận tự làm mới.
 */
export function useCaseReceptionQuery(caseId: string) {
  return useQuery({
    queryKey: receptionKeys.list({ caseId }),
    queryFn: () => api.listByCase(caseId),
    select: (items) =>
      items.find((r) => r.status !== ReceptionStatus.CANCELLED) ?? null,
    staleTime: 30_000,
  });
}
