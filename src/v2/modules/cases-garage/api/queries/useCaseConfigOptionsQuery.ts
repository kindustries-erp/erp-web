import { useQuery } from "@tanstack/react-query";
import { casesApi } from "../casesApi";
import { casesKeys } from "./casesKeys";

/** Danh mục phân loại và thuộc tính của phiếu dịch vụ (cấu hình riêng của garage). */
export function useCaseConfigOptionsQuery() {
  return useQuery({
    queryKey: casesKeys.configOptions(),
    queryFn: () => casesApi.configOptions(),
    staleTime: 5 * 60_000,
  });
}
