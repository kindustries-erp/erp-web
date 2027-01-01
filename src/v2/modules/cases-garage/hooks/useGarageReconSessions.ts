import { useQuery } from "@tanstack/react-query";
import { casesKeys } from "../api/queries/casesKeys";
import { garageReconWebApi } from "../api/reconciliationGarageApi";

/** Các phiên đang điền dở của chính người dùng. Trang đối soát ở tab khác nên quay về cửa sổ là lấy lại. */
export const useGarageReconSessions = () =>
  useQuery({
    queryKey: [...casesKeys.all, "reconciliation-sessions"],
    queryFn: garageReconWebApi.list,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
