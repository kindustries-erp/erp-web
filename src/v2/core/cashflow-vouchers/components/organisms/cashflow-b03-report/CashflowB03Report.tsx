import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { CashflowB03ReportData } from "../../../domain/types/cashflowB03.types";
import { CashflowB03ReportTable } from "./CashflowB03ReportTable";

export interface CashflowB03ReportProps {
  /** Bộ lọc (năm, chế độ) do nơi dùng ghép vào, nằm cạnh tiêu đề. */
  filter?: React.ReactNode;
  report?: CashflowB03ReportData;
  isLoading?: boolean;
  isError?: boolean;
}

/** Báo cáo B03 theo tháng: bộ lọc, bảng chỉ tiêu × tháng và ghi chú. Dữ liệu do nơi dùng truyền vào. */
export const CashflowB03Report: React.FC<CashflowB03ReportProps> = ({
  filter,
  report,
  isLoading = false,
  isError = false,
}) => {
  const { t } = useV2Translation();
  const b = (key: string) => t(`v2.cashflowVouchers.b03.${key}`);
  const rows = report?.rows ?? [];
  const hasData = rows.some((r) => r.kind !== "balance" && r.total !== 0);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-1">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <V2Text weight="semibold">
          {b("title")}
          {report?.form ? ` · ${report.form}` : ""}
        </V2Text>
        {filter}
      </div>
      {isError ? (
        <V2Text as="p" color="destructive">
          {b("loadError")}
        </V2Text>
      ) : isLoading ? (
        <V2Text as="p" color="muted">
          …
        </V2Text>
      ) : (
        <>
          {!hasData && (
            <V2Text as="p" color="muted">
              {b("empty")}
            </V2Text>
          )}
          <CashflowB03ReportTable rows={rows} />
          <V2Text variant="helper" as="p">
            {b("note")}
          </V2Text>
        </>
      )}
    </div>
  );
};
CashflowB03Report.displayName = "CashflowB03Report";
