import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { CashflowB03ReportData } from "../../../domain/types/cashflowB03.types";
import { b03YearOptions } from "./cashflowB03Format";
import { CashflowB03ReportTable } from "./CashflowB03ReportTable";

export interface CashflowB03ReportProps {
  year: number;
  onYearChange: (year: number) => void;
  report?: CashflowB03ReportData;
  isLoading?: boolean;
  isError?: boolean;
  /** Năm hiện tại để dựng danh sách năm; mặc định theo đồng hồ máy. */
  currentYear?: number;
}

/** Báo cáo B03 theo tháng: chọn năm, bảng chỉ tiêu × tháng và ghi chú. Dữ liệu do nơi dùng truyền vào. */
export const CashflowB03Report: React.FC<CashflowB03ReportProps> = ({
  year,
  onYearChange,
  report,
  isLoading = false,
  isError = false,
  currentYear = new Date().getFullYear(),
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
        <div className="w-32">
          <V2Combobox
            aria-label={b("year")}
            options={b03YearOptions(currentYear).map((y) => ({
              value: String(y),
              label: String(y),
            }))}
            value={String(year)}
            onValueChange={(next) => next && onYearChange(Number(next))}
            searchable={false}
          />
        </div>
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
