import { useQuery } from "@tanstack/react-query";
import { cashflowNetoffApi as api } from "../cashflowNetoffApi";
import { cashflowManagementKeys as keys } from "./cashflowManagementKeys";

/**
 * Các truy vấn cấn trừ của một dòng tiền. Khóa nằm dưới `keys.all`, nên đổi
 * đối tượng, cấn hay gỡ đều làm mới cả drawer lẫn bảng.
 */
export const useCashflowNetoffDetailQuery = (id: string, enabled = true) =>
  useQuery({
    queryKey: keys.netoff(id),
    queryFn: () => api.detail(id),
    enabled,
  });

export const useCashflowNetoffPartnerQuery = (id: string, enabled = true) =>
  useQuery({
    queryKey: keys.netoffPartner(id),
    queryFn: () => api.partner(id),
    enabled,
  });

export const useCashflowNetoffHistoryQuery = (id: string, enabled = true) =>
  useQuery({
    queryKey: keys.netoffHistory(id),
    queryFn: () => api.history(id),
    enabled,
  });
