import * as React from "react";
import { V2DrawerLinesTable, V2Stack, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { GarageCaseLine, GarageCaseOrigin } from "../../../cases";
import { formatQuoteNumber } from "../../garage-case-quote";
import {
  activeGarageCaseLines,
  applyGarageLinesDiscountPct,
  createGarageCaseLineDraft,
  sumGarageEntryLinesTotals,
  type GarageCaseEntryLineDraft,
} from "../garageCaseEntryLines.helper";
import "../garageCaseEntry.locale";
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
import { useGarageLinesKeyNav } from "./useGarageLinesKeyNav";
import { useGarageLinesScrollSync } from "./useGarageLinesScrollSync";

export interface GarageCaseEntryLinesProps {
  /** Dòng đang lưu của phiếu. */
  lines?: GarageCaseLine[];
  /** Có bản nháp là đang sửa; bỏ trống là chỉ xem. */
  drafts?: GarageCaseEntryLineDraft[];
  /** Khóa dòng sai sau lần bấm Lưu. */
  errors?: readonly string[];
  onChange?: (drafts: GarageCaseEntryLineDraft[]) => void;
  /** Thêm dòng trống (loại mặc định phụ tùng; chọn hàng từ danh mục thì tự đổi loại). */
  onAdd?: () => void;
  /** Về giá trị KGara của một dòng (chỉ khi xem); bỏ trống thì ẩn nút. */
  onRevertLine?: (lineId: string) => void;
  /** Hiện cột thuế (theo trạng thái Xuất hóa đơn); mặc định true. */
  showTax?: boolean;
  /** Hiện cột giá vốn (bảng hạng mục chính); `origin` quyết định cách đọc giá vốn đang lưu. */
  showCost?: boolean;
  origin?: GarageCaseOrigin;
  /** Bảng điều chỉnh trước thuế & phân bổ thanh toán đặt dưới BulkBar, đồng bộ cuộn ngang. */
  renderSummary?: (sync: {
    scrollRef: React.RefObject<HTMLDivElement>;
    onScroll: React.UIEventHandler<HTMLDivElement>;
  }) => React.ReactNode;
  /** Bấm xóa một dòng; bỏ trống thì xóa ngay (bảng hóa đơn riêng dùng để hỏi xác nhận). */
  onRemoveLine?: (key: string, index: number) => void;
  /** Nhãn bảng (aria); mặc định "Hạng mục". */
  title?: string;
  testId?: string;
  /** Câu báo dòng sai; mặc định theo quy tắc hạng mục. */
  invalidMessage?: string;
  /** Giãn hết chiều cao khung cha flex-col: chỉ bảng cuộn, BulkBar và bảng tổng hợp đứng yên bên dưới. */
  fillHeight?: boolean;
}

/** Bảng hạng mục của phiếu: xem như KGara, hoặc nhập trực tiếp khi có bản nháp. */
export function GarageCaseEntryLines({
  lines,
  drafts,
  errors = [],
  onChange,
  onAdd,
  onRevertLine,
  showTax = true,
  showCost = false,
  origin,
  renderSummary,
  onRemoveLine,
  title: titleProp,
  testId = "garage-case-entry-lines",
  invalidMessage,
  fillHeight = false,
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
      drafts ??
      originals.map((line) => createGarageCaseLineDraft(line, origin)),
    [drafts, originals, origin],
  );
  const totals = React.useMemo(
    () => sumGarageEntryLinesTotals(lines, rows),
    [lines, rows],
  );
  const columns = React.useMemo(
    () => buildGarageEntryLineColumns(t, showTax, showCost),
    [t, showTax, showCost],
  );
  const rowsRef = React.useRef(rows);
  rowsRef.current = rows;
  const onChangeRef = React.useRef(onChange);
  onChangeRef.current = onChange;
  const onRevertLineRef = React.useRef(onRevertLine);
  onRevertLineRef.current = onRevertLine;
  const onRemoveLineRef = React.useRef(onRemoveLine);
  onRemoveLineRef.current = onRemoveLine;

  const replace = React.useCallback(
    (key: string, next?: GarageCaseEntryLineDraft) =>
      onChangeRef.current?.(
        rowsRef.current.flatMap((row) =>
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
        onChange={(next) => replace(row.key, next)}
        onRemove={() =>
          onRemoveLineRef.current
            ? onRemoveLineRef.current(row.key, index)
            : replace(row.key)
        }
        onRevert={
          onRevertLineRef.current && row.lineId
            ? () => onRevertLineRef.current?.(row.lineId as string)
            : undefined
        }
      />
    ),
    [byId, editing, replace],
  );
  const title = titleProp ?? t("v2.garageCaseEntry.linesTitle", "Hạng mục");
  const scroll = useGarageLinesScrollSync();
  const { container, add, onKeyDown } = useGarageLinesKeyNav(
    rows.length,
    onAdd,
  );

  const totalLabel = t("v2.garageCaseEntry.total", "Tổng cộng");
  const addLineButton =
    editing && onAdd ? <GarageCaseEntryAddLine onAdd={add} /> : null;

  return (
    <V2Stack
      ref={container}
      gap="xs"
      className={cn(fillHeight && "min-h-0 flex-1 [&>*]:shrink-0")}
      data-testid={testId}
      onKeyDown={editing ? onKeyDown : undefined}
    >
      <div
        ref={scroll.linesWrapRef}
        onScrollCapture={scroll.onLinesScrollCapture}
        className={cn(fillHeight && "flex min-h-0 !shrink flex-1 flex-col")}
      >
        <V2DrawerLinesTable<GarageCaseEntryLineDraft>
          ariaLabel={title}
          columns={columns}
          rows={rows}
          getRowKey={(row) => row.key}
          renderCell={renderCell}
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
      </div>
      {rows.length === 0 && addLineButton}
      {editing && (
        <GarageCaseEntryLinesErrors
          message={invalidMessage}
          rowNumbers={errors.map(
            (key) => rows.findIndex((r) => r.key === key) + 1,
          )}
        />
      )}
      {editing && rows.length > 0 && (
        <GarageCaseEntryBulkBar
          showTax={showTax}
          onApplyTax={(rate) =>
            onChange?.(rows.map((row) => ({ ...row, taxRate: rate })))
          }
          onApplyDiscountPct={(pct) =>
            onChange?.(applyGarageLinesDiscountPct(rows, pct))
          }
        />
      )}
      {renderSummary?.({
        scrollRef: scroll.summaryScrollRef,
        onScroll: scroll.onSummaryScroll,
      })}
    </V2Stack>
  );
}
