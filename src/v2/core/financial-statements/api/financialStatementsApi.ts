import type { V2AccountingRegime } from "@/v2/core/company-profile";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  StatementReport,
  StatementScopeParams,
  TrialBalance,
} from "../domain/financialStatements.types";

const BASE = "/api/v2/financial-statements-finance";

/** Chi nhánh theo header chi nhánh đang chọn (API tự đọc). */
export const financialStatementsApi = {
  trialBalance: async (
    scope: StatementScopeParams,
    dateFrom: string,
    dateTo: string,
  ) =>
    (
      await v2HttpClient.get<{ data: TrialBalance }>(`${BASE}/trial-balance`, {
        params: { ...scope, dateFrom, dateTo },
      })
    ).data.data,
  report: async (
    form: "b01" | "b02",
    scope: StatementScopeParams,
    year: number,
    regime?: V2AccountingRegime,
  ) =>
    (
      await v2HttpClient.get<{ data: StatementReport }>(`${BASE}/${form}`, {
        params: { ...scope, year, regime },
      })
    ).data.data,
};
