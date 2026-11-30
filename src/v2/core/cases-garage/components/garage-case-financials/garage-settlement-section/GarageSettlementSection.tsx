import type * as React from "react";
import { Eye } from "lucide-react";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  V2DrawerRowList,
  type DrawerRowProps,
} from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { V2DrawerLinesTable } from "@/v2/shared/components/organisms/v2-drawer-lines-table";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatQuoteMoney } from "../../garage-case-quote/garage-quote-summary/GarageQuoteSummary.sections";
import {
  formatShare,
  type GarageCaseDocumentRow,
} from "../garageCaseDocument.helper";
import type { GarageCaseDocumentRef } from "../garageCaseFinancials.type";

export interface GarageSettlementSectionProps {
  title: string;
  summaryRows: (DrawerRowProps & { key: string; hidden?: boolean })[];
  rows: GarageCaseDocumentRow[];
  /** Mẫu số của cột tỷ trọng. */
  total: number | null;
  /** Cảnh báo hiện ngay dưới phần tổng. */
  notice?: React.ReactNode;
  onOpenDocument: (document: GarageCaseDocumentRef) => void;
  "data-testid"?: string;
}

/** Một phía thu hoặc chi: phần tổng và bảng chứng từ cấn trừ, chỉ xem. */
export function GarageSettlementSection({
  title,
  summaryRows,
  rows,
  total,
  notice,
  onOpenDocument,
  "data-testid": testId,
}: GarageSettlementSectionProps) {
  const { t } = useV2Translation();
  const label = (key: string) => t(`v2.garageCaseFinancials.table.${key}`);

  const renderItem = (row: GarageCaseDocumentRow) => (
    <V2Stack gap="none" className="min-w-0">
      <V2Stack className="flex-row flex-wrap items-center gap-1">
        <V2Text variant="caption" weight="semibold">
          {row.title}
        </V2Text>
        {row.insurerPaid && (
          <V2Badge variant="outline" size="xs">
            {label("insurerBadge")}
          </V2Badge>
        )}
        {row.invoiceDeleted && (
          <V2Badge variant="destructive" size="xs">
            {label("deletedBadge")}
          </V2Badge>
        )}
        {!row.counted && (
          <V2Badge variant="secondary" size="xs">
            {label("referenceBadge")}
          </V2Badge>
        )}
      </V2Stack>
      <V2Text variant="caption" color="muted">
        {row.subtitle || "—"}
      </V2Text>
    </V2Stack>
  );

  const cells: Record<string, (row: GarageCaseDocumentRow) => React.ReactNode> =
    {
      item: renderItem,
      amount: (row) => formatQuoteMoney(row.amount),
      share: (row) => formatShare(row.amount, total),
      actions: (row) => (
        <V2Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={`${label("view")}: ${row.title}`}
          onClick={() => onOpenDocument(row.ref)}
        >
          <Eye className="h-3.5 w-3.5" />
        </V2Button>
      ),
    };

  return (
    <DrawerSection title={title} count={rows.length}>
      <V2Stack gap="xs" data-testid={testId}>
        <V2DrawerRowList rows={summaryRows} />
        {notice}
        <V2DrawerLinesTable<GarageCaseDocumentRow>
          ariaLabel={title}
          columns={[
            {
              id: "item",
              header: label("item"),
              grow: true,
              minWidth: 220,
              wrap: true,
            },
            {
              id: "amount",
              header: label("amount"),
              width: 130,
              align: "right",
            },
            { id: "share", header: label("share"), width: 70, align: "right" },
            {
              id: "actions",
              header: label("actions"),
              width: 64,
              align: "center",
            },
          ]}
          rows={rows}
          getRowKey={(row) => row.key}
          renderCell={(column, row) => cells[column.id]?.(row)}
          emptyLabel={label("empty")}
        />
        {rows.some((row) => !row.counted) && (
          <V2Text variant="caption" color="muted">
            {label("referenceNote")}
          </V2Text>
        )}
      </V2Stack>
    </DrawerSection>
  );
}
