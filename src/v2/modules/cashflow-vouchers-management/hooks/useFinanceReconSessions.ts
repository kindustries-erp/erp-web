import { useQuery } from "@tanstack/react-query";
import { financeReconWebApi } from "../api/financeReconWebApi";
import { cashflowManagementKeys } from "../api/queries/cashflowManagementKeys";

/** Các phiên đang điền dở của chính người dùng. Trang đối soát ở tab khác nên quay về cửa sổ là lấy lại. */
export const useFinanceReconSessions = () =>
  useQuery({
    queryKey: [...cashflowManagementKeys.all, "reconciliation-sessions"],
    queryFn: financeReconWebApi.list,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
