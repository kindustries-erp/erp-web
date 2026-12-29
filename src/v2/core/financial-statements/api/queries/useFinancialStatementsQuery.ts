import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { V2AccountingRegime } from "@/v2/core/company-profile";
import type { StatementScopeParams } from "../../domain/financialStatements.types";
import { financialStatementsApi } from "../financialStatementsApi";

export const financialStatementsKeys = {
  all: ["v2-financial-statements"] as const,
  trialBalance: (scope: StatementScopeParams, from: string, to: string) =>
    [...financialStatementsKeys.all, "trial-balance", scope, from, to] as const,
  report: (
    form: "b01" | "b02",
    scope: StatementScopeParams,
    year: number,
    regime?: V2AccountingRegime,
  ) => [...financialStatementsKeys.all, form, scope, year, regime] as const,
  b03: (year: number, regime?: V2AccountingRegime) =>
    [...financialStatementsKeys.all, "b03", year, regime] as const,
};

const OPTIONS = { placeholderData: keepPreviousData, staleTime: 60_000 };

export const useTrialBalanceQuery = (
  scope: StatementScopeParams,
  dateFrom: string,
  dateTo: string,
  enabled = true,
) =>
  useQuery({
    queryKey: financialStatementsKeys.trialBalance(scope, dateFrom, dateTo),
    queryFn: () => financialStatementsApi.trialBalance(scope, dateFrom, dateTo),
    enabled,
    ...OPTIONS,
  });

export const useStatementReportQuery = (
  form: "b01" | "b02",
  scope: StatementScopeParams,
  year: number,
  regime?: V2AccountingRegime,
  enabled = true,
) =>
  useQuery({
    queryKey: financialStatementsKeys.report(form, scope, year, regime),
    queryFn: () => financialStatementsApi.report(form, scope, year, regime),
    enabled,
    ...OPTIONS,
  });

/** B03 lấy từ sao kê, sổ quỹ; các trang đó không xóa cache này nên mỗi lần mở tab thì tải lại. */
export const useCashflowB03Query = (
  year: number,
  regime?: V2AccountingRegime,
) =>
  useQuery({
    queryKey: financialStatementsKeys.b03(year, regime),
    queryFn: () => financialStatementsApi.b03(year, regime),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
