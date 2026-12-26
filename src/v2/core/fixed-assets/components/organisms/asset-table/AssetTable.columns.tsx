import { V2TableText } from "@/v2/shared/components/molecules/v2-table-text";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table";
import { ColumnValueType, TableColumnAlign } from "@/v2/shared/types/v2-table";
import {
  ASSET_CLASSES,
  ASSET_STATUSES,
  type FixedAsset,
} from "../../../domain/fixedAssets.types";
import type { AssetText } from "../../../hooks/useAssetText";
import {
  AssetStatusBadge,
  BLANK_TEXT,
  DATE,
  day,
  money,
  options,
  plain,
  TEXT,
} from "./assetColumns.cells";

export const buildAssetColumns = (
  a: AssetText,
  open: (id: string) => void,
): V2Column<FixedAsset>[] => {
  const visible: Record<string, boolean> = ASSET_VIEW_VISIBILITY.overview;
  const f = (key: string) => a(`fields.${key}`);
  const text = (
    key:
      | "categoryName"
      | "branchName"
      | "holderName"
      | "location"
      | "serialNo"
      | "orderNo",
    size: number,
  ): V2Column<FixedAsset> => ({
    key,
    label: f(key),
    size,
    mobileSlot: "meta",
    filter: BLANK_TEXT,
    cell: (row) => plain(row[key]),
  });
  const columns: V2Column<FixedAsset>[] = [
    {
      key: "assetCode",
      label: f("assetCode"),
      size: 200,
      mobileSlot: "subtitle",
      filter: TEXT,
      summary: { variant: "label", label: a("total") },
      cell: (row) => (
        <V2TableText
          text={row.assetCode}
          enableCopy
          onDetailClick={() => open(row.id)}
        />
      ),
    },
    {
      key: "name",
      label: f("name"),
      size: 220,
      mobileSlot: "title",
      filter: TEXT,
      cell: (row) => plain(row.name),
    },
    {
      key: "assetClass",
      label: f("assetClass"),
      size: 150,
      mobileSlot: "meta",
      filter: options(ASSET_CLASSES, (v) => a(`classes.${v}`)),
      cell: (row) => plain(a(`classes.${row.assetClass}`)),
    },
    text("categoryName", 170),
    text("branchName", 150),
    {
      key: "invoiceFlag",
      label: f("invoiceFlag"),
      size: 130,
      mobileSlot: "meta",
      filter: options([1, 0], (v) => a(`books.${v}`)),
      cell: (row) => plain(a(`books.${row.invoiceFlag}`)),
    },
    {
      key: "status",
      label: f("status"),
      size: 135,
      align: TableColumnAlign.CENTER,
      mobileSlot: "badge",
      filter: options(ASSET_STATUSES, (v) => a(`statuses.${v}`)),
      cell: (row) => <AssetStatusBadge status={row.status} a={a} />,
    },
    money("originalCost", f("originalCost"), (r) => r.originalCost),
    money("accumulated", f("accumulated"), (r) => r.accumulated),
    money("remaining", f("remaining"), (r) => r.remaining),
    money("monthlyAmount", f("monthlyAmount"), (r) => r.monthlyAmount),
    {
      key: "months",
      label: f("months"),
      size: 110,
      align: TableColumnAlign.RIGHT,
      filter: { valueType: ColumnValueType.NUMBER },
      cell: (row) => plain(row.months),
    },
    {
      key: "inUseDate",
      label: f("inUseDate"),
      size: 130,
      filter: DATE,
      cell: (row) => plain(day(row.inUseDate)),
    },
    text("holderName", 150),
    text("location", 150),
    text("serialNo", 130),
    text("orderNo", 170),
    {
      key: "createdAt",
      label: f("createdAt"),
      size: 120,
      filter: DATE,
      cell: (row) => plain(day(row.createdAt)),
    },
  ];
  return columns.map((col) => ({ ...col, defaultHidden: !visible[col.key] }));
};

const OVERVIEW = {
  assetCode: true,
  name: true,
  assetClass: true,
  categoryName: false,
  branchName: true,
  invoiceFlag: true,
  status: true,
  originalCost: true,
  accumulated: true,
  remaining: true,
  monthlyAmount: true,
  months: false,
  inUseDate: false,
  holderName: true,
  location: false,
  serialNo: false,
  orderNo: false,
  createdAt: false,
};

export const ASSET_VIEW_VISIBILITY = {
  overview: OVERVIEW,
  all: Object.fromEntries(Object.keys(OVERVIEW).map((k) => [k, true])),
};
