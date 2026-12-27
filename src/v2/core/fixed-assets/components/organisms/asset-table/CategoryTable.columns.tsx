import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2TableText } from "@/v2/shared/components/molecules/v2-table-text";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table";
import { ColumnValueType, TableColumnAlign } from "@/v2/shared/types/v2-table";
import {
  ASSET_CLASSES,
  type AssetCategory,
} from "../../../domain/fixedAssets.types";
import type { AssetText } from "../../../hooks/useAssetText";
import { BLANK_TEXT, money, options, plain, TEXT } from "./assetColumns.cells";

export const buildCategoryColumns = (
  a: AssetText,
  open?: (row: AssetCategory) => void,
): V2Column<AssetCategory>[] => [
  {
    key: "code",
    label: a("category.code"),
    size: 130,
    mobileSlot: "subtitle",
    filter: TEXT,
    cell: (row) => (
      <V2TableText
        text={row.code}
        onDetailClick={open ? () => open(row) : undefined}
      />
    ),
  },
  {
    key: "name",
    label: a("category.name"),
    size: 260,
    mobileSlot: "title",
    filter: TEXT,
    cell: (row) => plain(row.name),
  },
  {
    key: "assetClass",
    label: a("fields.assetClass"),
    size: 170,
    mobileSlot: "meta",
    filter: options(ASSET_CLASSES, (v) => a(`classes.${v}`)),
    cell: (row) => plain(a(`classes.${row.assetClass}`)),
  },
  {
    key: "defaultMonths",
    label: a("category.defaultMonths"),
    size: 190,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "meta",
    filter: { valueType: ColumnValueType.NUMBER },
    cell: (row) => plain(row.defaultMonths),
  },
  {
    ...money<AssetCategory>(
      "thresholdAmount",
      a("category.thresholdAmount"),
      (r) => r.thresholdAmount,
      false,
    ),
    size: 170,
  },
  {
    key: "isActive",
    label: a("fields.status"),
    size: 140,
    align: TableColumnAlign.CENTER,
    mobileSlot: "badge",
    filter: options(["true", "false"], (v) => a(`category.active.${v}`)),
    cell: (row) => (
      <V2Badge size="sm" variant={row.isActive ? "success" : "secondary"}>
        {a(`category.active.${row.isActive}`)}
      </V2Badge>
    ),
  },
  {
    key: "note",
    label: a("fields.note"),
    size: 260,
    filter: BLANK_TEXT,
    cell: (row) => plain(row.note),
  },
];
