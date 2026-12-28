import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type {
  GarageStatementCandidatesQuery,
  GarageStatementVoucherRef,
} from "../dtos/garageCashflowStatement.dto";
import { garageCashflowStatementApi as api } from "../garageCashflowStatementApi";
import { garageCashflowKeys as keys } from "./garageCashflowKeys";

/** Dòng sao kê, sổ quỹ phiếu đang gắn và số dòng khớp tốt. */
export const useGarageCashflowStatementLinkQuery = (id: string | null) =>
  useQuery({
    queryKey: keys.statementLink(id ?? ""),
    queryFn: () => api.get(id as string),
    enabled: !!id,
    staleTime: 30_000,
  });

/** Dòng gợi ý và kết quả tìm để gắn vào phiếu. */
export const useGarageCashflowStatementCandidatesQuery = (
  voucher: GarageStatementVoucherRef,
  query: GarageStatementCandidatesQuery,
  options: { enabled?: boolean; retry?: boolean } = {},
) =>
  useQuery({
    ...options,
    queryKey: keys.statementCandidates(voucher, query),
    queryFn: () => api.candidates(voucher, query),
    placeholderData: keepPreviousData,
  });
