import * as React from "react";
import {
  V2DrawerLinesTable,
  V2NumberInput,
  V2Text,
} from "@/v2/shared/components";
import type { V2DrawerLinesColumn } from "@/v2/shared/components/organisms/v2-drawer-lines-table";
import { Checkbox } from "@/v2/shared/ui/checkbox";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseLine, GarageCaseOrigin } from "../../../cases";
import { formatQuoteNumber } from "../../garage-case-quote";
import { garageLineLedgerOutsource } from "../garageCaseEntryLineCost.helper";
import {
  activeGarageCaseLines,
  createGarageCaseLineDraft,
  GARAGE_LINE_TYPE_PARTS,
  GARAGE_LINE_TYPE_SERVICE,
  isBlankGarageCaseLine,
  isGarageServiceDraft,
  sortGarageLinesForView,
  type GarageCaseEntryLineDraft,
} from "../garageCaseEntryLines.helper";
import { useGarageLineGroup } from "../useGarageLineGroup";
import { isGarageLineCostMissing } from "../garageCaseEntryMissingCost.helper";

type Column =
  | "index"
  | "type"
  | "name"
  | "quantity"
  | "unitPrice"
  | "outsourced"
  | "unitCost"
  | "totalCost";

const COLUMNS: ReadonlyArray<
  [Column, string, Omit<V2DrawerLinesColumn, "id" | "header">]
> = [
  ["index", "#", { width: 36, align: "right" }],
  ["type", "Loại", { width: 52, align: "center" }],
  ["name", "Tên SP-DV", { grow: true, minWidth: 200, wrap: true }],
  ["quantity", "Số lượng", { width: 72, align: "right" }],
  ["unitPrice", "Đơn giá", { width: 112, align: "right" }],
  ["outsourced", "GCN", { width: 56, align: "center" }],
  ["unitCost", "Giá vốn", { width: 136, align: "right" }],
  ["totalCost", "Tổng vốn", { width: 120, align: "right" }],
];

export interface GarageCaseInternalLinesTableProps {
  lines?: GarageCaseLine[];
  origin?: GarageCaseOrigin;
  /** Có bản nháp là đang sửa; bỏ trống là chỉ xem. */
  drafts?: GarageCaseEntryLineDraft[];
  /** Tô vàng ô giá vốn còn thiếu (mở từ In lợi nhuận dự kiến). */
  highlightMissing?: boolean;
  onChange?: (drafts: GarageCaseEntryLineDraft[]) => void;
}

/** Bảng giá vốn và gia công ngoài (GCN) theo từng hạng mục, chỉ có trong modal Thông tin nội bộ. */
export function GarageCaseInternalLinesTable({
  lines,
  origin,
  drafts,
  highlightMissing = false,
  onChange,
}: GarageCaseInternalLinesTableProps) {
  const { t } = useV2Translation();
  const originals = React.useMemo(() => activeGarageCaseLines(lines), [lines]);
  const byId = new Map(originals.map((line) => [line.id, line]));
  const editing = Boolean(drafts && onChange);
  const all =
    drafts ?? originals.map((line) => createGarageCaseLineDraft(line, origin));
  const filled = all.filter((row) => !isBlankGarageCaseLine(row));
  const rows = editing ? filled : sortGarageLinesForView(filled);
  const getRowGroup = useGarageLineGroup(rows);
  const originalOf = (row: GarageCaseEntryLineDraft) =>
    row.lineId ? byId.get(row.lineId) : undefined;
  const totalOf = (row: GarageCaseEntryLineDraft) =>
    garageLineLedgerOutsource(originalOf(row)) ??
    (row.unitCost === null ? null : row.unitCost * (row.quantity ?? 1));
  const header = (id: Column, fallback: string) =>
    id === "index" ? "#" : t(`v2.garageCaseEntry.columns.${id}`, fallback);
  const patch = (key: string, next: Partial<GarageCaseEntryLineDraft>) =>
    onChange?.(all.map((row) => (row.key === key ? { ...row, ...next } : row)));

  const renderCell = (
    { id }: { id: string },
    row: GarageCaseEntryLineDraft,
    index: number,
  ) => {
    const ledger = garageLineLedgerOutsource(originalOf(row));
    switch (id as Column) {
      case "index":
        return index + 1;
      case "type": {
        const code = isGarageServiceDraft(row)
          ? GARAGE_LINE_TYPE_SERVICE
          : GARAGE_LINE_TYPE_PARTS;
        return t(`v2.garageCaseEntry.lineTypes.${code}`, code);
      }
      case "name":
        return row.productName || row.productCode || "—";
      case "quantity":
        return formatQuoteNumber(row.quantity);
      case "unitPrice":
        return formatQuoteNumber(row.unitPrice);
      case "outsourced":
        if (ledger) return "✓";
        if (!isGarageServiceDraft(row)) return null;
        if (!editing) return row.isOutsourced ? "✓" : null;
        return (
          <Checkbox
            aria-label={`${header("outsourced", "GCN")} ${index + 1}`}
            checked={row.isOutsourced}
            onCheckedChange={(value) =>
              patch(row.key, { isOutsourced: value === true })
            }
          />
        );
      case "unitCost": {
        // Tiền gia công từ bút toán KGara chỉ xem, không sửa ở ERP.
        if (ledger) return "—";
        if (!editing) return formatQuoteNumber(row.unitCost);
        const missing =
          highlightMissing && isGarageLineCostMissing(row, originalOf(row));
        return (
          <V2NumberInput
            aria-label={`${header("unitCost", "Giá vốn")} ${index + 1}`}
            aria-invalid={missing || undefined}
            className={missing ? "border-warning bg-warning-bg" : undefined}
            sizeVariant="xs"
            min={0}
            decimals={2}
            value={row.unitCost}
            onValueChange={(unitCost) => patch(row.key, { unitCost })}
          />
        );
      }
      case "totalCost":
        return formatQuoteNumber(totalOf(row));
    }
  };

  return (
    <V2DrawerLinesTable<GarageCaseEntryLineDraft>
      ariaLabel={t(
        "v2.garageCaseEntry.internal.linesTitle",
        "Giá vốn hạng mục",
      )}
      columns={COLUMNS.map(([id, fallback, layout]) => ({
        id,
        header: header(id, fallback),
        ...layout,
      }))}
      rows={rows}
      getRowKey={(row) => row.key}
      renderCell={renderCell}
      getRowGroup={editing ? undefined : getRowGroup}
      maxHeight="50vh"
      footerLabel={
        <V2Text as="span" variant="body-sm" weight="semibold">
          {t("v2.garageCaseEntry.total", "Tổng cộng")}
        </V2Text>
      }
      footerCells={{
        totalCost: formatQuoteNumber(
          rows.reduce((sum, row) => sum + (totalOf(row) ?? 0), 0),
        ),
      }}
      emptyLabel={t("v2.garageCaseEntry.empty", "Chưa có hạng mục")}
    />
  );
}
