import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { cashflowImportApi } from "../cashflowImportApi";
import type { CashflowSourceType } from "../dtos/cashflowManagement.dto";
import { cashflowManagementKeys as keys } from "./cashflowManagementKeys";

/** Lịch sử import của một tài khoản / sổ quỹ, mới nhất trước, theo trang. */
export const useCashflowImportBatchesQuery = (
  sourceType: CashflowSourceType,
  accountId: string,
  { page, pageSize }: { page: number; pageSize: number },
) =>
  useQuery({
    queryKey: keys.importBatches(sourceType, accountId, page, pageSize),
    queryFn: () =>
      cashflowImportApi.listBatches({ sourceType, accountId }, page, pageSize),
    placeholderData: keepPreviousData,
  });

/** Khoảng đang thiếu sao kê; tự tải lại sau khi import hoặc hoàn tác. */
export const useCashflowStatementGapsQuery = (
  sourceType: CashflowSourceType,
  accountId: string | null,
) =>
  useQuery({
    queryKey: keys.statementGaps(sourceType, accountId ?? ""),
    queryFn: () =>
      cashflowImportApi.findGaps({
        sourceType,
        accountId: accountId as string,
      }),
    enabled: !!accountId,
  });
