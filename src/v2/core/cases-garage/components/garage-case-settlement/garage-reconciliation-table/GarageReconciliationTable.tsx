import { useMemo } from "react";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  V2DrawerLinesTable,
  type V2DrawerLinesColumn,
} from "@/v2/shared/components/organisms/v2-drawer-lines-table";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { reconcileGarageCase } from "../garageReconciliation.helper";
import type { GarageReconciliationGroup } from "../garageReconciliation.type";
import { GarageReconciliationCell } from "./GarageReconciliationCell";
import { GarageReconciliationGroupHeader } from "./GarageReconciliationGroupHeader";
import { GarageReconciliationIdle } from "./GarageReconciliationIdle";
import type {
  GarageReconciliationColumnId,
  GarageReconciliationTableProps,
} from "./GarageReconciliationTable.type";

const KEY = "v2.garageCaseSettlement";

const COLUMNS: readonly (Omit<V2DrawerLinesColumn, "id" | "header"> & {
  id: GarageReconciliationColumnId;
})[] = [
  { id: "voucher", grow: true, minWidth: 150, wrap: true },
  { id: "statement", grow: true, minWidth: 125, wrap: true },
  { id: "invoice", grow: true, minWidth: 145, wrap: true },
  { id: "amount", width: 95, align: "right" },
  { id: "status", width: 120, wrap: true },
];

/**
 * Bảng đối soát thu chi của phiếu dịch vụ: mỗi dòng đọc ngang là phiếu thu chi, sao kê, hóa đơn, số tiền và tình
 * trạng, chia nhóm theo khoản. Điện thoại thì mỗi dòng thành một thẻ.
 */
export function GarageReconciliationTable({
  data,
  onAction,
  ...actions
}: GarageReconciliationTableProps) {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();
  const { groups, expected, cancelled } = useMemo(
    () => reconcileGarageCase(data),
    [data],
  );
  const { permissions } = data;
  const rows = groups.flatMap((group) => group.rows);
  const columns = COLUMNS.map((column) => ({
    ...column,
    header: t(`${KEY}.reconcile.column.${column.id}`),
  }));
  const header = (group: GarageReconciliationGroup) => (
    <GarageReconciliationGroupHeader
      group={group}
      permissions={permissions}
      onAction={onAction}
    />
  );
  const showsReference = groups.some(
    ({ kind }) => kind === "CUSTOMER" || kind === "INSURER",
  );

  return (
    <V2Stack gap="xs" data-testid="garage-reconciliation">
      {showsReference && (
        <V2Text variant="caption" color="muted">
          {t(`${KEY}.reconcile.referenceNote`)}
        </V2Text>
      )}
      {!rows.length ? (
        !data.needsOutInvoice && (
          <V2Text variant="caption" color="muted">
            {t(`${KEY}.empty`)}
          </V2Text>
        )
      ) : isMobile ? (
        <V2Stack className="overflow-hidden rounded border border-border">
          {groups.map((group) => (
            <div key={group.key} className="border-b border-border">
              <div className="bg-muted/50 px-3 py-1.5">{header(group)}</div>
              {group.rows.map((row) => (
                <dl
                  key={row.key}
                  className="grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-x-2 gap-y-1 border-t border-border px-3 py-2"
                >
                  {columns.map((column) => (
                    <div key={column.id} className="contents">
                      <dt className="text-xs text-muted-fg">{column.header}</dt>
                      <dd className="min-w-0">
                        <GarageReconciliationCell
                          column={column.id}
                          row={row}
                          permissions={permissions}
                          {...actions}
                        />
                      </dd>
                    </div>
                  ))}
                </dl>
              ))}
            </div>
          ))}
        </V2Stack>
      ) : (
        <V2DrawerLinesTable
          ariaLabel={t(`${KEY}.reconcile.title`)}
          columns={columns}
          rows={rows}
          getRowKey={(row) => row.key}
          getRowGroup={({ group }) => ({
            key: group.key,
            label: header(group),
          })}
          renderCell={({ id }, row) => (
            <GarageReconciliationCell
              column={id as GarageReconciliationColumnId}
              row={row}
              permissions={permissions}
              {...actions}
            />
          )}
          maxHeight="none"
        />
      )}
      <GarageReconciliationIdle
        expected={expected}
        cancelled={cancelled}
        openDocument={actions.openDocument}
      />
    </V2Stack>
  );
}
