import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { caseAdvisorApi } from "../caseAdvisorApi";
import { casesKeys } from "./casesKeys";

/** Nhân viên để chọn Cố vấn dịch vụ; giữ kết quả cũ khi đang gõ tìm. */
export function useCaseAdvisorsQuery(search: string) {
  return useQuery({
    queryKey: casesKeys.advisors(search),
    queryFn: () => caseAdvisorApi.list(search),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60_000,
  });
}
