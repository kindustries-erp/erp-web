import * as React from "react";
import { V2DrawerLinesTable, V2Stack, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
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
import { moveGarageLineFocus } from "./garageCaseEntryLinesNav";
import { useGarageLinesScrollSync } from "./useGarageLinesScrollSync";

export interface GarageCaseEntryLinesProps {
  /** Dòng đang lưu của phiếu. */
  lines?: GarageCaseLine[];
  /** Có bản nháp là đang sửa; bỏ trống là chỉ xem. */
  drafts?: GarageCaseEntryLineDraft[];
  /** Khóa dòng sai sau lần bấm Lưu. */
  errors?: readonly string[];
  /** Khóa dòng sai thuế suất khi xuất hóa đơn. */
  taxErrors?: readonly string[];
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
}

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
  showCost = false,
  origin,
  renderSummary,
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
        taxInvalid={taxErrors.includes(row.key)}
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
    [byId, editing, replace, taxErrors],
  );
  const title = titleProp ?? t("v2.garageCaseEntry.linesTitle", "Hạng mục");
  const container = React.useRef<HTMLDivElement>(null);
  const scroll = useGarageLinesScrollSync();
  const focusNew = React.useRef(false);
  const add = () => {
    focusNew.current = true;
    onAdd?.();
  };

  // Dòng vừa thêm: đưa con trỏ vào ô đầu tiên (Mã SP) để gõ tiếp, không cần chuột.
  React.useEffect(() => {
    if (!focusNew.current) return;
    focusNew.current = false;
    const lastRow = container.current?.querySelector("tbody tr:last-of-type");
    lastRow?.querySelector<HTMLInputElement>("input")?.focus();
  }, [rows.length]);

  /** Mũi tên chuyển ô như bảng tính; Enter ở dòng cuối (khi không đang chọn gợi ý) thì thêm dòng mới. */
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (moveGarageLineFocus(event)) {
      event.preventDefault();
      return;
    }
    if (event.key !== "Enter" || event.defaultPrevented || !onAdd) return;
    const target = event.target as HTMLElement;
    if (target.tagName !== "INPUT") return;
    const row = target.closest("tr");
    const rowsInBody = container.current?.querySelectorAll("tbody tr");
    if (!row || !rowsInBody || row !== rowsInBody[rowsInBody.length - 1])
      return;
    event.preventDefault();
    add();
  };

  const rowNumbersOf = (keys: readonly string[]) =>
    keys.map((key) => rows.findIndex((r) => r.key === key) + 1);
  const totalLabel = t("v2.garageCaseEntry.total", "Tổng cộng");
  const addLineButton =
    editing && onAdd ? <GarageCaseEntryAddLine onAdd={add} /> : null;

  return (
    <V2Stack
      ref={container}
      gap="xs"
      data-testid={testId}
      onKeyDown={editing ? onKeyDown : undefined}
    >
      <div
        ref={scroll.linesWrapRef}
        onScrollCapture={scroll.onLinesScrollCapture}
      >
        <V2DrawerLinesTable<GarageCaseEntryLineDraft>
          ariaLabel={title}
          columns={columns}
          rows={rows}
          getRowKey={(row) => row.key}
          renderCell={renderCell}
          maxHeight="none"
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
