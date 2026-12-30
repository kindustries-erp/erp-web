import type * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { CashflowB03ReportData } from "../../../domain/types/cashflowB03.types";
import { CashflowB03ReportTable } from "./CashflowB03ReportTable";

export interface CashflowB03ReportProps {
  report?: CashflowB03ReportData;
  isLoading?: boolean;
  isError?: boolean;
}

/** Bảng B03 chỉ tiêu × tháng. Dữ liệu, mã mẫu, bộ lọc và ghi chú do nơi dùng ghép. */
export const CashflowB03Report: React.FC<CashflowB03ReportProps> = ({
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
        </>
      )}
    </div>
  );
};
CashflowB03Report.displayName = "CashflowB03Report";
