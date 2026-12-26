import type { V2AccountingRegime } from "@/v2/core/company-profile";
import type { CashflowB03ReportData } from "@/v2/core/cashflow-vouchers";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  StatementReport,
  StatementScopeParams,
  TrialBalance,
} from "../domain/financialStatements.types";

const BASE = "/api/v2/financial-statements-finance";
/** B03 tính từ dòng tiền nên API nằm ở phân hệ sao kê, theo quyền sao kê / sổ quỹ. */
const B03_URL = "/api/v2/cashflow-vouchers-management/reports/b03";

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
  b03: async (year: number, regime?: V2AccountingRegime) =>
    (
      await v2HttpClient.get<CashflowB03ReportData>(B03_URL, {
        params: { year, regime },
      })
    ).data,
};
