import type { V2ExportConditionSectionProps } from "@/v2/shared/components/molecules/v2-export-condition-section";

const NOOP = () => undefined;

/**
 * Công nợ là số dư hiện tại, không xuất theo kỳ. Khung điều kiện xuất vẫn đòi các trường kỳ,
 * nên truyền giá trị rỗng; chế độ luôn là "Theo filter hiện tại".
 */
export const DEBT_EXPORT_NO_PERIOD: Pick<
  V2ExportConditionSectionProps,
  | "periodType"
  | "onPeriodTypeChange"
  | "period"
  | "onPeriodChange"
  | "periodOptions"
  | "quarter"
  | "onQuarterChange"
  | "quarterOptions"
  | "dateFrom"
  | "onDateFromChange"
  | "dateTo"
  | "onDateToChange"
> = {
  periodType: "month",
  onPeriodTypeChange: NOOP,
  period: "",
  onPeriodChange: NOOP,
  periodOptions: [],
  quarter: "",
  onQuarterChange: NOOP,
  quarterOptions: [],
  dateFrom: "",
  onDateFromChange: NOOP,
  dateTo: "",
  onDateToChange: NOOP,
};
