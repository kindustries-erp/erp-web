import * as React from "react";
import { V2DrawerLinesTable, V2Stack, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatQuoteNumber } from "../../garage-case-quote";
import {
  activeGarageCaseLines,
  applyGarageLinesDiscountPct,
  createGarageCaseLineDraft,
  sortGarageLinesForView,
  sumGarageEntryLinesTotals,
  type GarageCaseEntryLineDraft,
} from "../garageCaseEntryLines.helper";
import "../garageCaseEntry.locale";
import { useGarageLineGroup } from "../useGarageLineGroup";
import { GarageCaseEntryBulkBar } from "./GarageCaseEntryBulkBar";
import { GarageCaseEntryLineCell } from "./GarageCaseEntryLineCell";
import {
  GarageCaseEntryAddLine,
  GarageCaseEntryLinesErrors,
} from "./GarageCaseEntryLinesExtras";
import {
  buildGarageEntryLineColumns,
  GarageEntryLineColumn,
} from "./GarageCaseEntryLines.columns";
import type { GarageCaseEntryLinesProps } from "./GarageCaseEntryLines.type";
import { useGarageLinesKeyNav } from "./useGarageLinesKeyNav";

export type { GarageCaseEntryLinesProps } from "./GarageCaseEntryLines.type";

const NO_ERRORS: readonly string[] = [];

/** Bảng hạng mục của phiếu: xem như KGara, hoặc nhập trực tiếp khi có bản nháp. */
export function GarageCaseEntryLines({
  lines,
  drafts,
  errors = [],
  taxErrors = NO_ERRORS,
  onChange,
  onAdd,
  onRevertLine,
  showTax = true,
  origin,
  compact = false,
  fillHeight = false,
  onRemoveLine,
  title: titleProp,
  testId = "garage-case-entry-lines",
  invalidMessage,
}: GarageCaseEntryLinesProps) {
  const { t } = useV2Translation();
  const originals = React.useMemo(() => activeGarageCaseLines(lines), [lines]);
  const byId = React.useMemo(
    () => new Map(originals.map((line) => [line.id, line])),
    [originals],
  );
  const editing = Boolean(drafts && onChange);
  const rows = React.useMemo(
    () =>
      editing && drafts
        ? drafts
        : sortGarageLinesForView(
            drafts ??
              originals.map((line) => createGarageCaseLineDraft(line, origin)),
          ),
    [editing, drafts, originals, origin],
  );
  const getRowGroup = useGarageLineGroup(rows);
  const totals = React.useMemo(
    () => sumGarageEntryLinesTotals(lines, rows),
    [lines, rows],
  );
  const overridden =
    !editing && originals.some((line) => line.overriddenFields?.length);
  const columns = React.useMemo(
    () => buildGarageEntryLineColumns(t, showTax, compact, overridden),
    [t, showTax, compact, overridden],
  );
  // Hàng của bảng được memo nên callback của ô phải ổn định, đọc giá trị mới nhất qua ref.
  const latest = React.useRef({ rows, onChange, onRevertLine, onRemoveLine });
  latest.current = { rows, onChange, onRevertLine, onRemoveLine };

  const replace = React.useCallback(
    (key: string, next?: GarageCaseEntryLineDraft) =>
      latest.current.onChange?.(
        latest.current.rows.flatMap((row) =>
          row.key !== key ? [row] : next ? [next] : [],
        ),
      ),
    [],
  );

  const renderCell = React.useCallback(
    (column: { id: string }, row: GarageCaseEntryLineDraft, index: number) => (
      <GarageCaseEntryLineCell
        column={column.id}
        draft={row}
        index={index}
        original={row.lineId ? byId.get(row.lineId) : undefined}
        editing={editing}
        taxInvalid={taxErrors.includes(row.key)}
        onChange={(next) => replace(row.key, next)}
        onRemove={() =>
          latest.current.onRemoveLine
            ? latest.current.onRemoveLine(row.key, index)
            : replace(row.key)
        }
        onRevert={
          latest.current.onRevertLine && row.lineId
            ? () => latest.current.onRevertLine?.(row.lineId as string)
            : undefined
        }
      />
    ),
    [byId, editing, replace, taxErrors],
  );
  const title = titleProp ?? t("v2.garageCaseEntry.linesTitle", "Hạng mục");
  const nav = useGarageLinesKeyNav(rows.length, onAdd);
  const rowNumbersOf = (keys: readonly string[]) =>
    keys.map((key) => rows.findIndex((r) => r.key === key) + 1);
  const totalLabel = t("v2.garageCaseEntry.total", "Tổng cộng");
  const addLineButton =
    editing && onAdd ? <GarageCaseEntryAddLine onAdd={nav.add} /> : null;

  const bulkBar = editing && rows.length > 0 && (
    <GarageCaseEntryBulkBar
      showTax={showTax}
      onApplyTax={(rate) =>
        onChange?.(rows.map((row) => ({ ...row, taxRate: rate })))
      }
      onApplyDiscountPct={(pct) =>
        onChange?.(applyGarageLinesDiscountPct(rows, pct))
      }
    />
  );

  return (
    <V2Stack
      ref={nav.container}
      gap="xs"
      data-testid={testId}
      className={fillHeight ? "min-h-0 flex-1" : undefined}
      onKeyDown={editing ? nav.onKeyDown : undefined}
    >
      {compact && bulkBar}
      <V2DrawerLinesTable<GarageCaseEntryLineDraft>
        ariaLabel={title}
        columns={columns}
        rows={rows}
        getRowKey={(row) => row.key}
        renderCell={renderCell}
        getRowGroup={editing ? undefined : getRowGroup}
        maxHeight="none"
        fillHeight={fillHeight}
        footerOffsetCols={addLineButton ? 1 : 0}
        footerLabel={
          addLineButton ? (
            <div className="flex items-center justify-between gap-2">
              {addLineButton}
              <V2Text as="span" variant="body-sm" weight="semibold">
                {totalLabel}
              </V2Text>
            </div>
          ) : (
            totalLabel
          )
        }
        footerCells={{
          [GarageEntryLineColumn.AMOUNT]: formatQuoteNumber(totals.beforeTax),
          [GarageEntryLineColumn.TAX_AMOUNT]: formatQuoteNumber(
            totals.taxAmount,
          ),
          [GarageEntryLineColumn.AFTER_TAX_AMOUNT]: formatQuoteNumber(
            totals.withTax,
          ),
        }}
        emptyLabel={t("v2.garageCaseEntry.empty", "Chưa có hạng mục")}
      />
      {rows.length === 0 && addLineButton}
      {editing && (
        <>
          <GarageCaseEntryLinesErrors
            message={invalidMessage}
            rowNumbers={rowNumbersOf(errors)}
          />
          <GarageCaseEntryLinesErrors
            message={t(
              "v2.garageCaseEntry.invoiceTax.lineError",
              "Đang xuất hóa đơn nên hạng mục phải có thuế suất lớn hơn 0; xe bảo hiểm phải dùng chung một mức",
            )}
            rowNumbers={rowNumbersOf(taxErrors)}
          />
        </>
      )}
      {!compact && bulkBar}
    </V2Stack>
  );
}
