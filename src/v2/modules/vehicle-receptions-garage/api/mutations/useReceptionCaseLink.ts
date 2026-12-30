import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CASES_DASHBOARD_STATS_QUERY_KEY,
  GARAGE_WORKSHOP_BOARD_QUERY_KEY,
} from "@/v2/core/cases-garage";
import { receptionKeys } from "../queries/useVehicleReceptionQueries";
import { vehicleReceptionsGarageApi as api } from "../vehicleReceptionsGarageApi";

/** Dữ liệu điền sẵn form tạo phiếu dịch vụ từ phiếu tiếp nhận; không cache lâu vì phiếu có thể vừa đổi. */
export function useReceptionCaseDraftQuery(receptionId: string | null) {
  return useQuery({
    queryKey: [...receptionKeys.detail(receptionId ?? ""), "case-draft"],
    queryFn: () => api.caseDraft(receptionId as string),
    enabled: !!receptionId,
    staleTime: 0,
    gcTime: 0,
    retry: false,
  });
}

/**
 * Tạo phiếu dịch vụ từ form rồi gắn vào phiếu tiếp nhận (một transaction ở API).
 * Board xưởng: thẻ tiếp nhận biến mất, phiếu dịch vụ hiện ở cột Báo giá, nên làm mới board.
 */
export function useCreateCaseFromReceptionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: {
      receptionId: string;
      payload: object;
      branchId?: string;
    }) => api.createCase(v.receptionId, v.payload, v.branchId),
    onSuccess: (detail) => {
      void qc.invalidateQueries({ queryKey: receptionKeys.lists() });
      void qc.invalidateQueries({ queryKey: GARAGE_WORKSHOP_BOARD_QUERY_KEY });
      void qc.invalidateQueries({ queryKey: CASES_DASHBOARD_STATS_QUERY_KEY });
      qc.setQueryData(receptionKeys.detail(detail.id), detail);
    },
  });
}
