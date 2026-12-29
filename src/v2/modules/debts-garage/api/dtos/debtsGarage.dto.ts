import type {
  DebtExcessCaseRow,
  DebtExcessSummary,
  DebtGroupCaseRow,
  DebtGroupCasesExtra,
  DebtGroupRow,
  DebtHorizonCaseRow,
  DebtHorizonSummary,
} from "@/v2/core/debts";
import type { V2PaginationMeta } from "@/v2/shared/types/v2-pagination";
import type { V2SummaryMetric } from "@/v2/shared/types/v2-table";

type Summaries = Record<string, V2SummaryMetric | null>;

/** `GET api/v2/cashflow-garage/debts/{customers|suppliers}` */
export interface DebtGroupListDto {
  items: DebtGroupRow[];
  pagination: V2PaginationMeta;
  summaries?: Summaries;
}

/** `GET api/v2/cashflow-garage/debts/{customers|suppliers}/cases` */
export interface DebtGroupCasesDto {
  items: DebtGroupCaseRow[];
  pagination: V2PaginationMeta;
  summaries?: Summaries;
  extraData: DebtGroupCasesExtra;
}

/** `GET api/v2/cashflow-garage/debts/overview/time-horizons/:horizon/cases` */
export interface DebtHorizonCasesDto {
  items: DebtHorizonCaseRow[];
  pagination: V2PaginationMeta;
  extraData: { summary: DebtHorizonSummary };
}

/** `GET api/v2/cashflow-garage/debts/overview/excess/:kind/cases` */
export interface DebtExcessCasesDto {
  items: DebtExcessCaseRow[];
  pagination: V2PaginationMeta;
  extraData: { summary: DebtExcessSummary };
}
