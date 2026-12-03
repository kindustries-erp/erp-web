import type {
  OperatingExpenseRecord,
  OpexApplyRecurringResult,
  OpexRecurrenceScope,
  OpexRecurrenceType,
} from "@/v2/core/operating-expenses";
import type { V2PaginationMeta } from "@/v2/shared/types/v2-pagination";
import type { V2SummaryMetric } from "@/v2/shared/types/v2-table";

/** `GET api/v2/operating-expenses-garage` */
export interface OpexGarageListResultDto {
  items: OperatingExpenseRecord[];
  pagination: V2PaginationMeta;
  summaries?: Record<string, V2SummaryMetric | null>;
}

/** Response một bản ghi: `{ message, data }` */
export interface OpexGarageEnvelopeDto<T = OperatingExpenseRecord> {
  message?: string;
  data: T;
}

/** Body tạo/sửa, khớp `CreateOperatingExpenseGarageDto` của API */
export interface OpexGaragePayloadDto {
  periodYear: number;
  periodMonth: number;
  categoryKey: string;
  categoryName: string;
  amount: string;
  ojAmount: string;
  note: string | null;
  recurrenceType: OpexRecurrenceType | null;
  recurrenceUntilYear: number | null;
  recurrenceUntilMonth: number | null;
  branchIds?: string[];
}

/** Body `POST :id/apply-recurring` (không đổi kỳ của dòng) */
export type OpexGarageApplyRecurringDto = Omit<
  OpexGaragePayloadDto,
  "periodYear" | "periodMonth"
> & { scope: OpexRecurrenceScope };

export type OpexGarageApplyRecurringResultDto = OpexApplyRecurringResult & {
  item?: OperatingExpenseRecord;
};
