import { Tag } from "lucide-react";
import { V2Progress, V2Text } from "@/v2/shared/components/atoms";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import type { CasesDashboardClassRowView } from "../casesDashboard.type";
import {
  CLASS_DOT_COLORS,
  CLASS_ICONS,
  ClassificationStageCell,
} from "./casesDashboardClassification.cell";

export function buildClassificationColumns(
  t: (key: string, fallback: string) => string,
): V2Column<CasesDashboardClassRowView>[] {
  const unit = t("v2.garageCasesDashboard.kpi.vehiclesUnit", "xe");
  const col = (key: string, fallback: string) =>
    t(`v2.garageCasesDashboard.classification.columns.${key}`, fallback);

  return [
    {
      key: "key",
      label: col("classification", "Phân loại"),
      size: 190,
      cell: (row) => {
        const Icon = CLASS_ICONS[row.key] ?? Tag;
        return (
          <div className="flex items-center gap-2 font-medium">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${CLASS_DOT_COLORS[row.key]}`}
            />
            <Icon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <V2Text as="span" variant="body-sm" className="truncate">
              {t(`v2.garageCasesDashboard.classification.${row.key}`, row.key)}
            </V2Text>
          </div>
        );
      },
      summary: {
        variant: "label",
        label: t("v2.casesDashboardGarage.funnel.totalRow", "Tổng cộng"),
      },
    },
    {
      key: "vehicles",
      label: col("intake", "Tổng Tiếp Nhận"),
      size: 145,
      align: TableColumnAlign.RIGHT,
      cell: (row) => (
        <ClassificationStageCell
          cell={{ vehicles: row.vehicles, amount: row.amount }}
          unit={unit}
        />
      ),
      summary: {
        variant: "qty",
        accessor: (r) => r.vehicles,
        unit,
        metricTitle: col("intake", "Tổng Tiếp Nhận"),
      },
    },
    {
      key: "quotation",
      label: col("quotation", "Báo Giá"),
      size: 135,
      align: TableColumnAlign.RIGHT,
      cell: (row) => (
        <ClassificationStageCell
          cell={row.quotation}
          unit={unit}
          tone="text-violet-600 dark:text-violet-400"
        />
      ),
      summary: {
        variant: "qty",
        accessor: (r) => r.quotation?.vehicles ?? 0,
        unit,
        metricTitle: col("quotation", "Báo Giá"),
      },
    },
    {
      key: "inProgress",
      label: col("inProgress", "Đang Làm (Dự Thu)"),
      size: 155,
      align: TableColumnAlign.RIGHT,
      cell: (row) => (
        <ClassificationStageCell
          cell={row.inProgress}
          unit={unit}
          tone="text-amber-600 dark:text-amber-400"
        />
      ),
      summary: {
        variant: "qty",
        accessor: (r) => r.inProgress?.vehicles ?? 0,
        unit,
        metricTitle: col("inProgress", "Đang Làm (Dự Thu)"),
      },
    },
    {
      key: "completed",
      label: col("completed", "Hoàn Thành (Doanh Thu)"),
      size: 170,
      align: TableColumnAlign.RIGHT,
      cell: (row) => (
        <ClassificationStageCell
          cell={row.completed}
          unit={unit}
          tone="text-emerald-600 dark:text-emerald-400"
        />
      ),
      summary: {
        variant: "qty",
        accessor: (r) => r.completed?.vehicles ?? 0,
        unit,
        metricTitle: col("completed", "Hoàn Thành (Doanh Thu)"),
      },
    },
    {
      key: "cancelled",
      label: col("cancelled", "Hủy / Từ Chối"),
      size: 135,
      align: TableColumnAlign.RIGHT,
      cell: (row) => (
        <ClassificationStageCell
          cell={row.cancelled}
          unit={unit}
          tone="text-rose-600 dark:text-rose-400"
        />
      ),
      summary: {
        variant: "qty",
        accessor: (r) => r.cancelled?.vehicles ?? 0,
        unit,
        metricTitle: col("cancelled", "Hủy / Từ Chối"),
      },
    },
    {
      key: "conversionRate",
      label: col("rate", "Tỷ lệ Hoàn Tất"),
      size: 145,
      align: TableColumnAlign.CENTER,
      cell: (row) => {
        const rate = Math.round(row.conversionRate ?? 0);
        return (
          <div className="flex items-center justify-center gap-2">
            <V2Progress value={rate} tone="emerald" className="w-16" />
            <V2Text
              as="span"
              variant="caption"
              weight="bold"
              className="w-9 text-right tabular-nums"
            >
              {rate}%
            </V2Text>
          </div>
        );
      },
    },
  ];
}
