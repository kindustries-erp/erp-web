import { useQuery } from "@tanstack/react-query";
import { postingRulesV2Api } from "../postingRulesApi";
import { postingRulesKeys } from "./postingRulesKeys";

/** Toàn bộ quy tắc, dùng để tra tài khoản của một phân loại */
export function useRuleLookupQuery() {
  return useQuery({
    queryKey: postingRulesKeys.lookup(),
    queryFn: postingRulesV2Api.listAll,
    staleTime: 30_000,
    retry: false,
  });
}
