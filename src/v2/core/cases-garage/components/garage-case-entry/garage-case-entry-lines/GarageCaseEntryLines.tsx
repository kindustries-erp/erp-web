import * as React from "react";
import { Plus } from "lucide-react";
import {
  V2Button,
  V2DrawerLinesTable,
  V2Stack,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseLine } from "../../../cases";
import { formatQuoteNumber } from "../../garage-case-quote";
import {
  activeGarageCaseLines,
  createGarageCaseLineDraft,
  sumGarageEntryLinesTotals,
  type GarageCaseEntryLineDraft,
} from "../garageCaseEntryLines.helper";
import "../garageCaseEntry.locale";
import { GarageCaseEntryBulkBar } from "./GarageCaseEntryBulkBar";
import { GarageCaseEntryLineCell } from "./GarageCaseEntryLineCell";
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
  onChange?: (drafts: GarageCaseEntryLineDraft[]) => void;
  /** Thêm dòng trống (loại mặc định phụ tùng; chọn hàng từ danh mục thì tự đổi loại). */
  onAdd?: () => void;
  /** Về giá trị KGara của một dòng (chỉ khi xem); bỏ trống thì ẩn nút. */
  onRevertLine?: (lineId: string) => void;
  /** Hiện cột thuế (theo trạng thái Xuất hóa đơn); mặc định true. */
  showTax?: boolean;
  /** Bảng điều chỉnh trước thuế & phân bổ thanh toán đặt dưới BulkBar, đồng bộ cuộn ngang. */
  renderSummary?: (sync: {
    scrollRef: React.RefObject<HTMLDivElement>;
    onScroll: React.UIEventHandler<HTMLDivElement>;
  }) => React.ReactNode;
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
  renderSummary,
}: GarageCaseEntryLinesProps) {
  const { t } = useV2Translation();
  const originals = React.useMemo(() => activeGarageCaseLines(lines), [lines]);
  const byId = React.useMemo(
    () => new Map(originals.map((line) => [line.id, line])),
    [originals],
  );
  const editing = Boolean(drafts && onChange);
  const rows = React.useMemo(
    () => drafts ?? originals.map(createGarageCaseLineDraft),
    [drafts, originals],
  );
  const totals = React.useMemo(
    () => sumGarageEntryLinesTotals(lines, rows),
    [lines, rows],
  );
  const columns = React.useMemo(
    () => buildGarageEntryLineColumns(t, showTax),
    [t, showTax],
  );
  const rowsRef = React.useRef(rows);
  rowsRef.current = rows;
  const onChangeRef = React.useRef(onChange);
  onChangeRef.current = onChange;
  const onRevertLineRef = React.useRef(onRevertLine);
  onRevertLineRef.current = onRevertLine;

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
        onRemove={() => replace(row.key)}
        onRevert={
          onRevertLineRef.current && row.lineId
            ? () => onRevertLineRef.current?.(row.lineId as string)
            : undefined
        }
      />
    ),
    [byId, editing, replace],
  );
  const title = t("v2.garageCaseEntry.linesTitle", "Hạng mục");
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

  const totalLabel = t("v2.garageCaseEntry.total", "Tổng cộng");
  const addLineButton =
    editing && onAdd ? (
      <V2Stack gap="xs" className="flex-row items-center font-normal">
        <V2Button
          size="sm"
          variant="outline"
          leftIcon={<Plus className="size-3.5" />}
          onClick={add}
        >
          {t("v2.garageCaseEntry.addLine", "Thêm dòng")}
        </V2Button>
        <V2Text variant="caption" className="text-muted-foreground">
          {t(
            "v2.garageCaseEntry.addLineHint",
            "Gõ mã hoặc tên để tìm hàng; Enter ở dòng cuối để thêm dòng; phím mũi tên để chuyển ô",
          )}
        </V2Text>
      </V2Stack>
    ) : null;

  return (
    <V2Stack
      ref={container}
      gap="xs"
      data-testid="garage-case-entry-lines"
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
      {editing && errors.length > 0 && (
        <V2Text variant="caption" className="text-destructive">
          {t(
            "v2.garageCaseEntry.invalidLine",
            "Cần mã hoặc tên; số không âm; thuế suất tối đa 100%",
          )}{" "}
          (
          {errors
            .map((key) => rows.findIndex((r) => r.key === key) + 1)
            .join(", ")}
          )
        </V2Text>
      )}
      {editing && rows.length > 0 && (
        <GarageCaseEntryBulkBar
          showTax={showTax}
          onApplyTax={(rate) =>
            onChange?.(rows.map((row) => ({ ...row, taxRate: rate })))
          }
          onApplyDiscountPct={(pct) =>
            onChange?.(
              rows.map((row) => {
                const base = (row.quantity ?? 0) * (row.unitPrice ?? 0);
                return {
                  ...row,
                  lineDiscountAmount:
                    Math.round(((base * pct) / 100) * 100) / 100,
                };
              }),
            )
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
