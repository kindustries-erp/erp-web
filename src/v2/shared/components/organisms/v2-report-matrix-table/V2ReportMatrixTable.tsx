import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import type {
  V2ReportMatrixRowTone,
  V2ReportMatrixTableProps,
} from "./V2ReportMatrixTable.type";

const ROW_TONE: Record<V2ReportMatrixRowTone, string> = {
  line: "",
  total: "bg-surface-hover font-semibold",
  extra: "text-muted-fg italic",
};

const defaultFormat = (value: number | null | undefined) =>
  value == null ? "" : value.toLocaleString("vi-VN");

const cell = "px-2 py-1.5 text-right";
const head = "min-w-[96px] px-2 py-2 text-right";

/** Bảng chỉ tiêu × kỳ (tháng) có cột đầu/cuối, dòng tổng và cột chỉ tiêu dính trái. */
export const V2ReportMatrixTable: React.FC<V2ReportMatrixTableProps> = ({
  rows,
  itemHeader,
  codeHeader,
  periodHeaders,
  leadingHeader,
  trailingHeader,
  formatValue = defaultFormat,
  rowTestId = (row) => `report-row-${row.key}`,
  ariaLabel,
  className,
}) => (
  <div
    className={cn(
      "overflow-auto rounded-lg border border-border-light",
      className,
    )}
  >
    <table
      aria-label={ariaLabel}
      className="w-full border-collapse text-xs tabular-nums"
    >
      <thead className="sticky top-0 z-10 bg-surface-hover text-[11px] font-semibold text-muted-fg">
        <tr>
          <th className="sticky left-0 z-20 min-w-[280px] bg-surface-hover px-3 py-2 text-left">
            {itemHeader}
          </th>
          <th className="px-2 py-2 text-center">{codeHeader}</th>
          {leadingHeader && (
            <th className={cn(head, "min-w-[110px]")}>{leadingHeader}</th>
          )}
          {periodHeaders.map((h) => (
            <th key={h} className={head}>
              {h}
            </th>
          ))}
          <th className={cn(head, "min-w-[110px] px-3")}>{trailingHeader}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const tone = ROW_TONE[row.tone ?? "line"];
          return (
            <tr
              key={row.key}
              data-testid={rowTestId(row)}
              className={cn("border-t border-border-light", tone)}
            >
              <th
                scope="row"
                className={cn(
                  "sticky left-0 bg-surface px-3 py-1.5 text-left font-normal",
                  tone,
                )}
                style={{ paddingLeft: `${12 + (row.level ?? 0) * 12}px` }}
              >
                {row.label}
              </th>
              <td className="px-2 py-1.5 text-center text-muted-fg">
                {row.code ?? ""}
              </td>
              {leadingHeader && (
                <td className={cell}>{formatValue(row.leading)}</td>
              )}
              {row.values.map((value, i) => (
                <td key={i} className={cell}>
                  {formatValue(value)}
                </td>
              ))}
              <td className={cn(cell, "px-3 font-semibold")}>
                {formatValue(row.trailing)}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);
V2ReportMatrixTable.displayName = "V2ReportMatrixTable";
