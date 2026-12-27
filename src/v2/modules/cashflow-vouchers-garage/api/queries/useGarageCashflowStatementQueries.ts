import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { GarageStatementCandidatesQuery } from "../dtos/garageCashflowStatement.dto";
import { garageCashflowStatementApi as api } from "../garageCashflowStatementApi";
import { garageCashflowKeys as keys } from "./garageCashflowKeys";

/** Dòng sao kê, sổ quỹ phiếu đang gắn và số dòng khớp tốt. */
export const useGarageCashflowStatementLinkQuery = (id: string) =>
  useQuery({
    queryKey: keys.statementLink(id),
    queryFn: () => api.get(id),
    staleTime: 30_000,
  });

/** Dòng gợi ý và kết quả tìm để gắn vào phiếu. */
export const useGarageCashflowStatementCandidatesQuery = (
  id: string,
  query: GarageStatementCandidatesQuery,
) =>
  useQuery({
    queryKey: keys.statementCandidates(id, query),
    queryFn: () => api.candidates(id, query),
    placeholderData: keepPreviousData,
  });
