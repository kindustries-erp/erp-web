import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  V2DrawerLinesTable,
  type V2DrawerLinesColumn,
} from "@/v2/shared/components/organisms/v2-drawer-lines-table";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { cn } from "@/v2/shared/utils/cn";
import { reconciliationItemLabel } from "../garageReconciliation.labels";
import type {
  GarageReconciliationRow,
  GarageReconciliationSection,
  GarageReconciliationSectionKind,
} from "../garageReconciliation.type";
import { GarageReconciliationCell } from "./GarageReconciliationCell";
import { GarageReconciliationMobileRow } from "./GarageReconciliationMobileRow";
import { GarageReconciliationSectionHeader } from "./GarageReconciliationSectionHeader";
import type {
  GarageReconciliationActions,
  GarageReconciliationColumnId,
} from "./GarageReconciliationTable.type";

const KEY = "v2.garageCaseSettlement.reconcile";

const COLUMNS: readonly (Omit<V2DrawerLinesColumn, "id" | "header"> & {
  id: GarageReconciliationColumnId;
})[] = [
  { id: "item", grow: true, minWidth: 120, wrap: true },
  { id: "amount", width: 92, align: "right" },
  { id: "voucher", width: 154, wrap: true },
  { id: "statement", width: 138, wrap: true },
  { id: "invoice", grow: true, minWidth: 100, wrap: true },
  { id: "status", width: 128, wrap: true },
  { id: "actions", width: 116, align: "right" },
];

const EDGE: Record<GarageReconciliationSectionKind, string> = {
  RECEIVABLE: "border-l-approve-fg",
  PAYABLE: "border-l-warn-fg",
  OTHER_RECEIPT: "border-l-muted-fg",
  OTHER_PAYMENT: "border-l-muted-fg",
};

/** Câu nhắc của từng hạng mục: hóa đơn cần xem lại, sao kê cấn nhầm khoản. */
function useSectionWarnings(rows: GarageReconciliationRow[]) {
  const { t } = useV2Translation();
  return rows.flatMap((row) => {
    const { line } = row.group;
    if (!line || row.group.rows[0] !== row) return [];
    const item = reconciliationItemLabel(row, t);
    return [
      ...line.reviewReasons.map((r) =>
        t(`v2.garageCaseDebtInvoices.review.${r}`),
      ),
      ...line.crossStatements.map((c) =>
        t("v2.garageCaseDebtInvoices.crossStatement", {
          statement: c.statementCode,
          invoice: c.invoiceCode,
        }),
      ),
    ].map((text) => `${item}: ${text}`);
  });
}

export interface GarageReconciliationSectionCardProps extends GarageReconciliationActions {
  section: GarageReconciliationSection;
  mainDue: number;
}

/** Một thẻ của bảng đối soát: Phải thu, Phải trả, Thu khác hoặc Chi khác. */
export function GarageReconciliationSectionCard({
  section,
  mainDue,
  ...actions
}: GarageReconciliationSectionCardProps) {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();
  const { kind, rows } = section;
  const warnings = useSectionWarnings(rows);
  const direction = rows[0].group.direction;
  const hasActions = rows.some((row) => row.group.line);
  const columns = COLUMNS.filter(
    ({ id }) => id !== "actions" || hasActions,
  ).map((column) => ({
    ...column,
    header:
      column.id === "actions" ? (
        <span className="sr-only">{t(`${KEY}.column.actions`)}</span>
      ) : (
        t(
          `${KEY}.column.${column.id}${column.id === "voucher" ? `.${direction}` : ""}`,
        )
      ),
  }));

  return (
    <section
      aria-label={t(`${KEY}.section.${kind}`)}
      data-testid={`settlement-${kind}`}
      className={cn(
        "overflow-hidden rounded-lg border border-l-4 border-border bg-surface",
        EDGE[kind],
      )}
    >
      <GarageReconciliationSectionHeader section={section} mainDue={mainDue} />
      {warnings.map((text) => (
        <V2Text
          key={text}
          variant="caption"
          className="border-t border-border px-3 py-1.5 text-warn-fg"
        >
          {text}
        </V2Text>
      ))}
      {isMobile ? (
        <ul className="divide-y divide-border border-t border-border">
          {rows.map((row) => (
            <GarageReconciliationMobileRow
              key={row.key}
              row={row}
              columns={columns}
              {...actions}
            />
          ))}
        </ul>
      ) : (
        <V2DrawerLinesTable
          ariaLabel={t(`${KEY}.section.${kind}`)}
          columns={columns}
          rows={rows}
          getRowKey={(row) => row.key}
          renderCell={({ id }, row) => (
            <GarageReconciliationCell
              column={id as GarageReconciliationColumnId}
              row={row}
              {...actions}
            />
          )}
          maxHeight="none"
          borderless
        />
      )}
    </section>
  );
}
