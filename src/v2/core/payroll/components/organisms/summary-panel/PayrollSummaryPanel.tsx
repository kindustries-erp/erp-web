import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { usePayrollSummaryQuery } from "../../../api/payrollQueries";
import {
  SUMMARY_GROUPS,
  type SummaryGroup,
} from "../../../domain/payroll.types";
import { usePayrollText } from "../../../hooks/usePayrollText";
import { PayrollSummaryTable } from "./PayrollSummaryTable";

const RANGES = ["month", "year"] as const;
type SummaryRange = (typeof RANGES)[number];

export interface PayrollSummaryPanelProps {
  /** Tháng đang xem `YYYY-MM`; "Từ đầu năm" là từ tháng 1 tới tháng này. */
  period: string;
}

/** Tổng hợp lương đã chốt của các chi nhánh, theo chi nhánh, tháng hoặc phòng ban. */
export function PayrollSummaryPanel({ period }: PayrollSummaryPanelProps) {
  const p = usePayrollText();
  const [range, setRange] = React.useState<SummaryRange>("month");
  const [groupBy, setGroupBy] = React.useState<SummaryGroup>("BRANCH");
  const from = range === "year" ? `${period.slice(0, 4)}-01` : period;
  const query = usePayrollSummaryQuery({ from, to: period, groupBy });

  return (
    <div className="space-y-3" data-testid="payroll-summary">
      <div className="flex flex-wrap items-center gap-2">
        <V2Combobox
          className="min-w-0 flex-1 sm:w-44 sm:flex-none"
          aria-label={p("summary.range")}
          searchable={false}
          options={RANGES.map((value) => ({
            value,
            label: p(`summary.ranges.${value}`),
          }))}
          value={range}
          onValueChange={(value) => value && setRange(value as SummaryRange)}
        />
        <V2Combobox
          className="min-w-0 flex-1 sm:w-44 sm:flex-none"
          aria-label={p("summary.groupBy")}
          searchable={false}
          options={SUMMARY_GROUPS.map((value) => ({
            value,
            label: p(`summary.groups.${value}`),
          }))}
          value={groupBy}
          onValueChange={(value) => value && setGroupBy(value as SummaryGroup)}
        />
        <V2Text
          as="span"
          variant="body-sm"
          color="muted"
          className="w-full sm:w-auto"
        >
          {p("summary.hint")}
        </V2Text>
      </div>
      <PayrollSummaryTable
        // Bảng theo cách gộp mà số liệu trả về, để nhãn không lệch trong lúc tải
        rows={query.data?.rows ?? []}
        groupBy={query.data?.groupBy ?? groupBy}
        loading={query.isFetching}
      />
    </div>
  );
}
