import * as React from "react";
import type { FlowBalance, FlowIssue } from "@/v2/shared/api/flowResult";
import {
  V2DrawerLinesTable,
  V2Text,
  type V2DrawerLinesColumn,
} from "@/v2/shared/components";
import { V2FlowIssues } from "@/v2/shared/components/molecules/v2-flow-issues";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";

const K = "v2.invoices.adjustmentMatch";

/** Giá trị và công nợ của từng hóa đơn gốc sau khi ghép, kèm lỗi và cảnh báo của lần chạy thử. */
export const InvoiceMatchPreview: React.FC<{
  balances: FlowBalance[];
  issues: FlowIssue[];
}> = ({ balances, issues }) => {
  const { t } = useV2Translation();
  const title = t(`${K}.previewTitle`, "Hóa đơn gốc sau khi ghép");
  const columns: V2DrawerLinesColumn[] = [
    {
      id: "document",
      header: t(`${K}.balances.document`, "HĐ gốc"),
      grow: true,
      minWidth: 130,
    },
    ...(["total", "used", "remaining"] as const).map((id) => ({
      id,
      header: t(`${K}.balances.${id}`),
      width: 130,
      align: "right" as const,
    })),
  ];
  const renderCell = (
    column: V2DrawerLinesColumn,
    { ref, ...row }: FlowBalance,
  ) => {
    if (column.id === "document") return ref.code ?? "—";
    const value = row[column.id as "total" | "used" | "remaining"];
    if (column.id !== "remaining" || value >= 0) return formatAmount(value);
    return (
      <V2Text
        as="span"
        variant="body-sm"
        className="font-semibold text-warning"
      >
        {t(`${K}.balances.over`, { amount: formatAmount(-value) })}
      </V2Text>
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <V2FlowIssues issues={issues} />
      {balances.length > 0 && (
        <>
          <V2Text weight="medium">{title}</V2Text>
          <V2DrawerLinesTable<FlowBalance>
            ariaLabel={title}
            columns={columns}
            rows={balances}
            getRowKey={(row) => row.ref.id}
            renderCell={renderCell}
          />
        </>
      )}
    </div>
  );
};
InvoiceMatchPreview.displayName = "InvoiceMatchPreview";
