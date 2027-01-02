import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { payrollKeys, usePayrollLoadError } from "./payrollQueries";
import { settlementApi } from "./settlementApi";

export const settlementKeys = {
  slips: (period: string, branchId: string) =>
    [...payrollKeys.all, "slips", period, branchId] as const,
  payments: (period: string, branchId: string, all: boolean) =>
    [...payrollKeys.all, "payments", period, branchId, all] as const,
  mine: () => [...payrollKeys.all, "mine"] as const,
};

export function usePayrollSlipsQuery(period: string, branchId: string | null) {
  const result = useQuery({
    queryKey: settlementKeys.slips(period, branchId ?? ""),
    queryFn: () => settlementApi.slips({ period, branchId: branchId! }),
    enabled: Boolean(branchId),
    refetchOnMount: "always",
  });
  usePayrollLoadError(result.error);
  return result;
}

export function usePayrollPaymentsQuery(
  period: string,
  branchId: string | null,
  all: boolean,
) {
  const result = useQuery({
    queryKey: settlementKeys.payments(period, branchId ?? "", all),
    queryFn: () => settlementApi.payments({ period, branchId: branchId! }, all),
    enabled: Boolean(branchId),
    placeholderData: keepPreviousData,
    refetchOnMount: "always",
  });
  usePayrollLoadError(result.error);
  return result;
}

export function useMyPayslipsQuery() {
  const result = useQuery({
    queryKey: settlementKeys.mine(),
    queryFn: settlementApi.mine,
    refetchOnMount: "always",
  });
  usePayrollLoadError(result.error);
  return result;
}
