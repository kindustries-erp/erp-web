import { Layers } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/v2/shared/ui";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatCompactCurrency } from "@/v2/shared/utils/formatCompactCurrency";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import type {
  CasesDashboardClassKey,
  CasesDashboardClassRowView,
  CasesDashboardClassStageCell,
} from "../casesDashboard.type";

export interface CasesDashboardClassificationTableProps {
  rows: CasesDashboardClassRowView[];
  onRowClick?: (key: CasesDashboardClassKey) => void;
}

const DOT_COLORS: Record<CasesDashboardClassKey, string> = {
  SUA_CHUA_CHUNG: "bg-emerald-500",
  KY_GUI_NOI_BO: "bg-amber-500",
  OJ_NGOAI: "bg-violet-500",
  KHAC: "bg-teal-500",
};

function StageCell({
  cell,
  unit,
  tone = "text-foreground",
}: {
  cell?: CasesDashboardClassStageCell;
  unit: string;
  tone?: string;
}) {
  const v = cell?.vehicles ?? 0;
  const a = cell?.amount ?? 0;
  return (
    <div className="flex flex-col items-end">
      <span className={`font-semibold tabular-nums ${tone}`}>
        {formatNumber(v)} {unit}
      </span>
      <span className="text-[11px] text-muted-foreground tabular-nums">
        {formatCompactCurrency(a)}
      </span>
    </div>
  );
}

/** Bảng Chi tiết Phễu Chuyển Đổi theo 4 Phân Loại ERP (8 cột + Tổng cộng, giống V1). */
export function CasesDashboardClassificationTable({
  rows,
  onRowClick,
}: CasesDashboardClassificationTableProps) {
  const { t } = useV2Translation();
  const unit = t("v2.garageCasesDashboard.kpi.vehiclesUnit", "xe");
  const col = (key: string, fallback: string) =>
    t(`v2.garageCasesDashboard.classification.columns.${key}`, fallback);

  const sum = (pick: (r: CasesDashboardClassRowView) => number) =>
    rows.reduce((acc, r) => acc + pick(r), 0);
  const totalVehicles = sum((r) => r.vehicles);
  const totalCompleted = sum((r) => r.completed?.vehicles ?? 0);
  const totalRate =
    totalVehicles > 0 ? Math.round((totalCompleted / totalVehicles) * 100) : 0;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-foreground">
          <Layers className="h-3.5 w-3.5 text-primary" />
          {t(
            "v2.casesDashboardGarage.funnel.tableTitle",
            "Chi tiết Phễu Chuyển Đổi theo 4 Phân Loại ERP",
          )}
        </span>
      </div>
      <div className="overflow-x-auto rounded-lg border border-border/70">
        <Table data-testid="cases-dashboard-classification">
          <TableHeader>
            <TableRow>
              <TableHead className="w-10 text-center">#</TableHead>
              <TableHead>{col("classification", "Phân loại")}</TableHead>
              <TableHead className="text-right">
                {col("intake", "Tổng Tiếp Nhận")}
              </TableHead>
              <TableHead className="text-right">
                {col("quotation", "Báo Giá")}
              </TableHead>
              <TableHead className="text-right">
                {col("inProgress", "Đang Làm (Dự Thu)")}
              </TableHead>
              <TableHead className="text-right">
                {col("completed", "Hoàn Thành (Doanh Thu)")}
              </TableHead>
              <TableHead className="text-right">
                {col("cancelled", "Hủy / Từ Chối")}
              </TableHead>
              <TableHead className="text-right">
                {col("rate", "Tỷ lệ Chốt")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, idx) => (
              <TableRow
                key={row.key}
                onClick={onRowClick ? () => onRowClick(row.key) : undefined}
                className={
                  onRowClick ? "cursor-pointer hover:bg-muted/40" : undefined
                }
              >
                <TableCell className="text-center font-mono text-xs">
                  {idx + 1}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 font-medium">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${DOT_COLORS[row.key]}`}
                    />
                    <span>
                      {t(
                        `v2.garageCasesDashboard.classification.${row.key}`,
                        row.key,
                      )}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <StageCell
                    cell={{ vehicles: row.vehicles, amount: row.amount }}
                    unit={unit}
                  />
                </TableCell>
                <TableCell className="text-right">
                  <StageCell
                    cell={row.quotation}
                    unit={unit}
                    tone="text-violet-600 dark:text-violet-400"
                  />
                </TableCell>
                <TableCell className="text-right">
                  <StageCell
                    cell={row.inProgress}
                    unit={unit}
                    tone="text-amber-600 dark:text-amber-400"
                  />
                </TableCell>
                <TableCell className="text-right">
                  <StageCell
                    cell={row.completed}
                    unit={unit}
                    tone="text-emerald-600 dark:text-emerald-400"
                  />
                </TableCell>
                <TableCell className="text-right">
                  <StageCell
                    cell={row.cancelled}
                    unit={unit}
                    tone="text-rose-600 dark:text-rose-400"
                  />
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {Math.round(row.conversionRate ?? 0)}%
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell />
              <TableCell className="font-bold">
                {t("v2.casesDashboardGarage.funnel.totalRow", "Tổng cộng")}
              </TableCell>
              <TableCell className="text-right">
                <StageCell
                  cell={{
                    vehicles: totalVehicles,
                    amount: sum((r) => r.amount),
                  }}
                  unit={unit}
                />
              </TableCell>
              <TableCell className="text-right">
                <StageCell
                  cell={{
                    vehicles: sum((r) => r.quotation?.vehicles ?? 0),
                    amount: sum((r) => r.quotation?.amount ?? 0),
                  }}
                  unit={unit}
                />
              </TableCell>
              <TableCell className="text-right">
                <StageCell
                  cell={{
                    vehicles: sum((r) => r.inProgress?.vehicles ?? 0),
                    amount: sum((r) => r.inProgress?.amount ?? 0),
                  }}
                  unit={unit}
                />
              </TableCell>
              <TableCell className="text-right">
                <StageCell
                  cell={{
                    vehicles: totalCompleted,
                    amount: sum((r) => r.completed?.amount ?? 0),
                  }}
                  unit={unit}
                />
              </TableCell>
              <TableCell className="text-right">
                <StageCell
                  cell={{
                    vehicles: sum((r) => r.cancelled?.vehicles ?? 0),
                    amount: sum((r) => r.cancelled?.amount ?? 0),
                  }}
                  unit={unit}
                />
              </TableCell>
              <TableCell className="text-right font-bold tabular-nums">
                {totalRate}%
              </TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </div>
    </div>
  );
}
