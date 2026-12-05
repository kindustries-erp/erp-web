import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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

/** Tạo phiếu dịch vụ từ form rồi gắn vào phiếu tiếp nhận (một transaction ở API). */
export function useCreateCaseFromReceptionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { receptionId: string; payload: object }) =>
      api.createCase(v.receptionId, v.payload),
    onSuccess: (detail) => {
      void qc.invalidateQueries({ queryKey: receptionKeys.lists() });
      qc.setQueryData(receptionKeys.detail(detail.id), detail);
    },
  });
}
