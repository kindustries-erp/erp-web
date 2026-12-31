import { Pencil, Trash2 } from "lucide-react";
import {
  VatRateStatus,
  vatRateStatus,
  type VatRateSetting,
} from "@/v2/core/vat-rates";
import { V2Badge, V2Button, V2Text } from "@/v2/shared/components";
import {
  V2DrawerLinesTable,
  type V2DrawerLinesColumn,
} from "@/v2/shared/components/organisms/v2-drawer-lines-table";

const BADGE = {
  [VatRateStatus.CURRENT]: "success",
  [VatRateStatus.UPCOMING]: "warning",
  [VatRateStatus.PAST]: "secondary",
} as const;

export const formatVatRateDay = (day: string) =>
  day.split("-").reverse().join("/");

export interface VatRateTableProps {
  rates: readonly VatRateSetting[];
  canEdit: boolean;
  tr: (key: string) => string;
  onEdit: (row: VatRateSetting) => void;
  onDelete: (row: VatRateSetting) => void;
}

/** Các mức thuế, ngày mới nhất trước. Mức cuối cùng không xóa được. */
export function VatRateTable({
  rates,
  canEdit,
  tr,
  onEdit,
  onDelete,
}: VatRateTableProps) {
  const columns: V2DrawerLinesColumn[] = [
    { id: "day", header: tr("effectiveFrom"), width: 124 },
    { id: "rate", header: tr("rate"), width: 84, align: "right" },
    { id: "status", header: tr("status"), grow: true, minWidth: 124 },
    ...(canEdit ? [{ id: "actions", header: "", width: 84 }] : []),
  ];

  return (
    <V2DrawerLinesTable
      ariaLabel={tr("title")}
      columns={columns}
      rows={[...rates]}
      getRowKey={(row) => row.id}
      renderCell={(column, row) => {
        const day = formatVatRateDay(row.effectiveFrom);
        const status = vatRateStatus(row, rates);
        switch (column.id) {
          case "day":
            return <V2Text variant="body-sm">{day}</V2Text>;
          case "rate":
            return (
              <V2Text
                variant="body-sm"
                weight="semibold"
              >{`${row.rate}%`}</V2Text>
            );
          case "status":
            return <V2Badge variant={BADGE[status]}>{tr(status)}</V2Badge>;
          default:
            return (
              <>
                <V2Button
                  size="xs"
                  variant="ghost"
                  aria-label={`${tr("edit")} ${day}`}
                  onClick={() => onEdit(row)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </V2Button>
                <V2Button
                  size="xs"
                  variant="ghost"
                  aria-label={`${tr("delete")} ${day}`}
                  disabled={rates.length === 1}
                  onClick={() => onDelete(row)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </V2Button>
              </>
            );
        }
      }}
    />
  );
}
