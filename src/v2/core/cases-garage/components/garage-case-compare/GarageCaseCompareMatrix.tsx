import { V2Skeleton } from "@/v2/shared/components/atoms/v2-skeleton";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { GarageCaseDetail } from "../../cases";
import { GarageVoucherNameText } from "../../customer";
import { GarageCaseMarginBadge } from "../garage-cases-table";
import type { GarageCaseCompareSlot } from "./GarageCaseCompare.type";
import { GarageCaseCompareLines } from "./GarageCaseCompareLines";
import { formatCompareMoney } from "./garageCaseCompare.format";
import {
  GARAGE_CASE_COMPARE_SECTIONS,
  type GarageCaseCompareMetricRow,
} from "./garageCaseCompare.config";

export interface GarageCaseCompareMatrixProps {
  columns: Array<GarageCaseCompareSlot | undefined>;
  compact?: boolean;
}

function renderMetricCell(
  row: GarageCaseCompareMetricRow,
  record: GarageCaseDetail,
) {
  if (row.kind === "plate") {
    return (
      <V2Text as="span" variant="body-sm" className="font-mono font-medium">
        {record.licensePlate || "—"}
      </V2Text>
    );
  }
  if (row.kind === "customer") {
    return (
      <div className="flex min-w-0 w-full flex-col items-end overflow-hidden">
        <V2Text
          as="span"
          variant="body-sm"
          title={record.customerName ?? undefined}
          className="max-w-full truncate font-medium"
        >
          {record.customerName || "—"}
        </V2Text>
        <GarageVoucherNameText
          customerName={record.customerName}
          voucherName={record.voucherCustomerName}
          className="max-w-full"
        />
      </div>
    );
  }
  if (row.kind === "profit") {
    return (
      <div className="inline-flex items-center justify-end gap-1.5">
        <V2Text
          as="span"
          variant="body-sm"
          className="font-medium tabular-nums"
        >
          {formatCompareMoney(record.profit)}
        </V2Text>
        <GarageCaseMarginBadge margin={record.margin} />
      </div>
    );
  }
  if (row.kind === "lineCount") {
    const activeCount = (record.services ?? []).filter(
      (line) => !line.externalDeletedAt,
    ).length;
    return (
      <V2Text
        as="span"
        variant="body-sm"
        className="font-semibold tabular-nums"
      >
        {activeCount}
      </V2Text>
    );
  }
  if (row.kind === "lineDetails") {
    return <GarageCaseCompareLines lines={record.services ?? []} />;
  }
  const value = row.getText ? row.getText(record) : "—";
  return (
    <V2Text
      as="span"
      variant="body-sm"
      className={cn("font-medium", row.numeric && "tabular-nums")}
    >
      {String(value)}
    </V2Text>
  );
}

/** Thân bảng ma trận 4 cột: cột 1 chỉ tiêu, 3 cột còn lại gióng thẳng hàng theo từng phiếu. */
export function GarageCaseCompareMatrix({
  columns,
  compact = false,
}: GarageCaseCompareMatrixProps) {
  const { t } = useV2Translation();
  const gridColsClass = compact
    ? "grid-cols-[125px_repeat(3,minmax(0,1fr))]"
    : "grid-cols-[190px_repeat(3,minmax(0,1fr))]";

  return (
    <div>
      {GARAGE_CASE_COMPARE_SECTIONS.map((section) => (
        <div key={section.key}>
          <div
            className={`grid ${gridColsClass} border-y border-border/70 bg-muted/40`}
          >
            <div className="col-span-4">
              <div className="sticky left-0 w-fit px-3 py-1.5">
                <V2Text
                  variant="caption"
                  className="font-semibold uppercase tracking-wide"
                >
                  {t(section.titleKey, section.fallback)}
                </V2Text>
              </div>
            </div>
          </div>

          {section.rows.map((row) => (
            <div
              key={row.key}
              className={`grid ${gridColsClass} border-b border-border/40 transition-colors hover:bg-muted/20 last:border-b-0`}
            >
              <div
                className={cn(
                  "flex items-start border-r border-border/60 bg-surface",
                  compact ? "px-2 py-1.5" : "sticky left-0 z-10 px-3 py-2",
                )}
              >
                <V2Text variant="caption" color="muted" className="font-medium">
                  {t(row.labelKey, row.fallback)}
                </V2Text>
              </div>

              {columns.map((slot, index) => (
                <div
                  key={`${row.key}-${slot?.caseId ?? `empty-${index}`}`}
                  className={cn(
                    "min-w-0 overflow-hidden border-r border-border/40 last:border-r-0",
                    compact ? "px-2 py-1.5" : "px-3 py-2",
                    row.kind !== "lineDetails" && "text-right",
                    !slot && "bg-muted/10",
                  )}
                >
                  {slot?.loading ? (
                    <V2Skeleton className="ml-auto h-4 w-24" />
                  ) : slot?.record ? (
                    renderMetricCell(row, slot.record)
                  ) : (
                    <V2Text as="span" variant="caption" color="muted">
                      —
                    </V2Text>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
