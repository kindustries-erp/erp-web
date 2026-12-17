import { useQuery } from "@tanstack/react-query";
import { chartAccountsV2Api } from "../chartAccountsApi";
import { chartAccountsKeys } from "./chartAccountsKeys";

/** Toàn bộ tài khoản cho ô chọn */
export function useChartAccountOptionsQuery(enabled = true) {
  return useQuery({
    queryKey: chartAccountsKeys.options(),
    queryFn: chartAccountsV2Api.accountOptions,
    enabled,
    staleTime: 30_000,
  });
}
