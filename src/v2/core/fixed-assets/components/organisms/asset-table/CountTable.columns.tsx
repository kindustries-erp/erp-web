import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2TableText } from "@/v2/shared/components/molecules/v2-table-text";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table";
import { ColumnValueType, TableColumnAlign } from "@/v2/shared/types/v2-table";
import type { AssetCount } from "../../../domain/fixedAssets.types";
import type { AssetText } from "../../../hooks/useAssetText";
import {
  BLANK_TEXT,
  DATE,
  day,
  options,
  plain,
  TEXT,
} from "./assetColumns.cells";

export const buildCountColumns = (
  a: AssetText,
  open: (id: string) => void,
): V2Column<AssetCount>[] => {
  const f = (key: string) => a(`count.fields.${key}`);
  const num = (
    key: "total" | "counted" | "missing" | "damaged",
  ): V2Column<AssetCount> => ({
    key,
    label: NUM_LABEL[key](a),
    size: 135,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "meta",
    filter: { valueType: ColumnValueType.NUMBER },
    cell: (row) => plain(row[key]),
  });
  return [
    {
      key: "countNo",
      label: f("countNo"),
      size: 180,
      mobileSlot: "title",
      filter: TEXT,
      cell: (row) => (
        <V2TableText
          text={row.countNo}
          enableCopy
          onDetailClick={() => open(row.id)}
        />
      ),
    },
    {
      key: "countDate",
      label: f("countDate"),
      size: 130,
      mobileSlot: "meta",
      filter: DATE,
      cell: (row) => plain(day(row.countDate)),
    },
    {
      key: "branchName",
      label: a("fields.branchName"),
      size: 170,
      mobileSlot: "meta",
      filter: TEXT,
      cell: (row) => plain(row.branchName),
    },
    {
      key: "status",
      label: a("fields.status"),
      size: 140,
      align: TableColumnAlign.CENTER,
      mobileSlot: "badge",
      filter: options(["DRAFT", "CLOSED"], (v) => a(`count.statuses.${v}`)),
      cell: (row) => (
        <V2Badge
          size="sm"
          variant={row.status === "CLOSED" ? "success" : "warning"}
        >
          {a(`count.statuses.${row.status}`)}
        </V2Badge>
      ),
    },
    num("total"),
    num("counted"),
    num("missing"),
    num("damaged"),
    {
      key: "note",
      label: a("fields.note"),
      size: 240,
      filter: BLANK_TEXT,
      cell: (row) => plain(row.note),
    },
  ];
};

const NUM_LABEL = {
  total: (a: AssetText) => a("count.fields.total"),
  counted: (a: AssetText) => a("count.fields.counted"),
  missing: (a: AssetText) => a("count.results.MISSING"),
  damaged: (a: AssetText) => a("count.results.DAMAGED"),
};
