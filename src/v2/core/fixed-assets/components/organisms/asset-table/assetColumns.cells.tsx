import { formatIsoDateForDisplay } from "@/v2/shared/components";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table";
import { ColumnValueType, TableColumnAlign } from "@/v2/shared/types/v2-table";
import { toV2BusinessDay } from "@/v2/shared/utils/v2TimezoneHelper";
import { assetMoney } from "../../../domain/fixedAssets.rules";
import type { AssetStatus } from "../../../domain/fixedAssets.types";
import type { AssetText } from "../../../hooks/useAssetText";

const STATUS_VARIANT: Record<AssetStatus, "warning" | "success" | "secondary"> =
  { DRAFT: "warning", IN_USE: "success", DISPOSED: "secondary" };

export function AssetStatusBadge({
  status,
  a,
}: {
  status: AssetStatus;
  a: AssetText;
}) {
  return (
    <V2Badge variant={STATUS_VARIANT[status]} size="sm">
      {a(`statuses.${status}`)}
    </V2Badge>
  );
}

export const plain = (value: string | number | null | undefined) => (
  <V2Text as="span" className="block truncate">
    {value === null || value === undefined || value === "" ? "—" : value}
  </V2Text>
);
export const day = (value: string | null) =>
  value ? formatIsoDateForDisplay(toV2BusinessDay(value)) : "—";

/** Lọc và sắp xếp chạy ở server; tổng lấy từ API. */
export const money = <T,>(
  key: string,
  label: string,
  read: (row: T) => number,
  summary = true,
): V2Column<T> => ({
  key,
  label,
  size: 140,
  align: TableColumnAlign.RIGHT,
  mobileSlot: "meta",
  filter: { valueType: ColumnValueType.NUMBER },
  ...(summary && { summary: { variant: "amount" as const } }),
  cell: (row) => (
    <V2Text as="span" className="tabular-nums">
      {assetMoney(read(row))}
    </V2Text>
  ),
});

export const options = (
  values: readonly (string | number)[],
  label: (v: string) => string,
) => ({
  valueType: ColumnValueType.STATUS,
  filterOptions: values.map((v) => ({
    value: String(v),
    label: label(String(v)),
  })),
});
export const TEXT = { valueType: ColumnValueType.TEXT };
export const BLANK_TEXT = { ...TEXT, showBlankOption: true };
export const DATE = { valueType: ColumnValueType.DATE };
