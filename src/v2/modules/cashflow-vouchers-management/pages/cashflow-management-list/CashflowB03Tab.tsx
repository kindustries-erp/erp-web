import * as React from "react";
import { CashflowB03Report } from "@/v2/core/cashflow-vouchers";
import { useCashflowB03Query } from "../../api/queries/useCashflowB03Query";

/** Tab B03 của trang dòng tiền: giữ năm đang xem và gọi API báo cáo. */
export function CashflowB03Tab({ initialYear }: { initialYear?: number }) {
  const [year, setYear] = React.useState(
    initialYear ?? new Date().getFullYear(),
  );
  const report = useCashflowB03Query(year, null);
  return (
    <CashflowB03Report
      year={year}
      onYearChange={setYear}
      report={report.data}
      isLoading={report.isLoading}
      isError={report.isError}
    />
  );
}
