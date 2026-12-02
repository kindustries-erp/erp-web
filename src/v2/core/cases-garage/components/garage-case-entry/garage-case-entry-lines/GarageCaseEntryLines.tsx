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
  computeGarageEntryLineAmount,
  createGarageCaseLineDraft,
  GARAGE_LINE_TYPE_PARTS,
  GARAGE_LINE_TYPE_SERVICE,
  type GarageCaseEntryLineDraft,
} from "../garageCaseEntryLines.helper";
import "../garageCaseEntry.locale";
import { GarageCaseEntryLineCell } from "./GarageCaseEntryLineCell";
import {
  buildGarageEntryLineColumns,
  GarageEntryLineColumn,
} from "./GarageCaseEntryLines.columns";

export interface GarageCaseEntryLinesProps {
  /** Dòng đang lưu của phiếu. */
  lines?: GarageCaseLine[];
  /** Có bản nháp là đang sửa; bỏ trống là chỉ xem. */
  drafts?: GarageCaseEntryLineDraft[];
  /** Khóa dòng sai sau lần bấm Lưu. */
  errors?: readonly string[];
  onChange?: (drafts: GarageCaseEntryLineDraft[]) => void;
  onAdd?: (productTypeCode: string) => void;
  /** Về giá trị KGara của một dòng (chỉ khi xem); bỏ trống thì ẩn nút. */
  onRevertLine?: (lineId: string) => void;
}

/** Bảng hạng mục của phiếu: xem như KGara, hoặc nhập trực tiếp khi có bản nháp. */
export function GarageCaseEntryLines({
  lines,
  drafts,
  errors = [],
  onChange,
  onAdd,
  onRevertLine,
}: GarageCaseEntryLinesProps) {
  const { t } = useV2Translation();
  const originals = activeGarageCaseLines(lines);
  const byId = new Map(originals.map((line) => [line.id, line]));
  const editing = Boolean(drafts && onChange);
  const rows = drafts ?? originals.map(createGarageCaseLineDraft);
  const total = rows.reduce(
    (sum, row) =>
      sum +
      computeGarageEntryLineAmount(
        row,
        row.lineId ? byId.get(row.lineId) : undefined,
      ).beforeTax,
    0,
  );
  const replace = (key: string, next?: GarageCaseEntryLineDraft) =>
    onChange?.(
      rows.flatMap((row) => (row.key !== key ? [row] : next ? [next] : [])),
    );
  const title = t("v2.garageCaseEntry.linesTitle", "Hạng mục");

  return (
    <V2Stack gap="xs" data-testid="garage-case-entry-lines">
      <V2DrawerLinesTable<GarageCaseEntryLineDraft>
        ariaLabel={title}
        columns={buildGarageEntryLineColumns(t)}
        rows={rows}
        getRowKey={(row) => row.key}
        renderCell={(column, row, index) => (
          <GarageCaseEntryLineCell
            column={column.id}
            draft={row}
            index={index}
            original={row.lineId ? byId.get(row.lineId) : undefined}
            editing={editing}
            onChange={(next) => replace(row.key, next)}
            onRemove={() => replace(row.key)}
            onRevert={
              onRevertLine && row.lineId
                ? () => onRevertLine(row.lineId as string)
                : undefined
            }
          />
        )}
        footerLabel={t("v2.garageCaseEntry.total", "Tổng cộng")}
        footerCells={{
          [GarageEntryLineColumn.AMOUNT]: formatQuoteNumber(total),
        }}
        emptyLabel={t("v2.garageCaseEntry.empty", "Chưa có hạng mục")}
      />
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
      {editing && onAdd && (
        <V2Stack gap="xs" className="flex-row">
          <V2Button
            size="sm"
            variant="outline"
            leftIcon={<Plus className="size-3.5" />}
            onClick={() => onAdd(GARAGE_LINE_TYPE_PARTS)}
          >
            {t("v2.garageCaseEntry.addParts", "Thêm phụ tùng")}
          </V2Button>
          <V2Button
            size="sm"
            variant="outline"
            leftIcon={<Plus className="size-3.5" />}
            onClick={() => onAdd(GARAGE_LINE_TYPE_SERVICE)}
          >
            {t("v2.garageCaseEntry.addService", "Thêm dịch vụ")}
          </V2Button>
        </V2Stack>
      )}
    </V2Stack>
  );
}
