import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2TableText } from "@/v2/shared/components/molecules/v2-table-text";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import {
  MOVEMENT_TYPES,
  type AssetMovement,
} from "../../../domain/fixedAssets.types";
import type { AssetText } from "../../../hooks/useAssetText";
import { DATE, day, money, options, plain, TEXT } from "./assetColumns.cells";

export const buildMovementColumns = (
  a: AssetText,
  openAsset: (id: string) => void,
): V2Column<AssetMovement>[] => {
  const f = (key: string) => a(`movement.fields.${key}`);
  return [
    {
      key: "movementNo",
      label: f("movementNo"),
      size: 170,
      mobileSlot: "subtitle",
      filter: TEXT,
      cell: (row) => <V2TableText text={row.movementNo} enableCopy />,
    },
    {
      key: "movementType",
      label: f("movementType"),
      size: 130,
      mobileSlot: "badge",
      filter: options(MOVEMENT_TYPES, (v) => a(`movement.types.${v}`)),
      cell: (row) => plain(a(`movement.types.${row.movementType}`)),
    },
    {
      key: "movementDate",
      label: f("movementDate"),
      size: 120,
      mobileSlot: "meta",
      filter: DATE,
      cell: (row) => plain(day(row.movementDate)),
    },
    {
      key: "assetCode",
      label: a("fields.assetCode"),
      size: 170,
      mobileSlot: "meta",
      filter: TEXT,
      cell: (row) => (
        <V2TableText
          text={row.assetCode}
          onDetailClick={() => openAsset(row.assetId)}
        />
      ),
    },
    {
      key: "assetName",
      label: a("fields.name"),
      size: 220,
      mobileSlot: "title",
      filter: TEXT,
      cell: (row) => plain(row.assetName),
    },
    {
      key: "branchName",
      label: a("fields.branchName"),
      size: 210,
      mobileSlot: "meta",
      cell: (row) =>
        plain(
          row.toBranchName && row.toBranchName !== row.branchName
            ? `${row.branchName} → ${row.toBranchName}`
            : row.branchName,
        ),
    },
    money("originalCost", f("originalCost"), (r) => r.originalCost, false),
    money("delta", f("delta"), (r) => r.delta, false),
    {
      key: "reason",
      label: f("reason"),
      size: 240,
      mobileSlot: "meta",
      filter: TEXT,
      cell: (row) => plain(row.reason),
    },
    {
      key: "status",
      label: a("fields.status"),
      size: 120,
      align: TableColumnAlign.CENTER,
      filter: options(["POSTED", "CANCELLED"], (v) =>
        a(`movement.statuses.${v}`),
      ),
      cell: (row) => (
        <V2Badge
          size="sm"
          variant={row.status === "POSTED" ? "success" : "secondary"}
          title={row.cancelReason ?? undefined}
        >
          {a(`movement.statuses.${row.status}`)}
        </V2Badge>
      ),
    },
  ];
};
