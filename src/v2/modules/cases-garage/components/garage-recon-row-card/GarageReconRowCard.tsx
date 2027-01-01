import type * as React from "react";
import { V2Badge, V2Text } from "@/v2/shared/components";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import type { GarageReconRecord } from "../../domain/garageReconWeb.type";
import { flowOf } from "../../domain/garageReconWebFlow.rule";
import { verdictBadge } from "../../domain/garageReconWebSheet.rule";

export interface GarageReconRowCardProps {
  record: GarageReconRecord;
  /** Mọi hàng của cùng phiếu. */
  caseRows: GarageReconRecord[];
  k: (key: string, vars?: Record<string, unknown>) => string;
}

const text = (value: unknown) => String(value ?? "").trim();
const sum = (rows: GarageReconRecord[], flow: "in" | "out") =>
  rows
    .filter((r) => flowOf("work", r.cells) === flow)
    .reduce((total, r) => total + Number(r.cells.amount ?? 0), 0);

/** Tóm tắt hàng đang điền: khoản nào, đã có và còn thiếu gì, tổng cả phiếu; để không phải cuộn ngang. */
export const GarageReconRowCard: React.FC<GarageReconRowCardProps> = ({
  record,
  caseRows,
  k,
}) => {
  const { cells } = record;
  const flow = flowOf("work", cells);
  // Hàng sau trong cùng khoản để trống số phải thu, phải trả.
  const item = caseRows.filter(
    (r) => r.cells.category === cells.category && r.cells.party === cells.party,
  );
  const money = (value: unknown) => formatNumber(Number(value ?? 0));
  const [receivable, payable] = [sum(caseRows, "in"), sum(caseRows, "out")];
  const fields: [string, string][] = [
    [
      flow === "in" ? "in" : "out",
      money(item.reduce((s, r) => s + Number(r.cells.amount ?? 0), 0)),
    ],
    [
      "voucher",
      text(cells.voucherCode) ||
        (cells.newAmount
          ? k("page.card.newVoucher", { amount: money(cells.newAmount) })
          : ""),
    ],
    ["statement", money(cells.statement)],
    ["noStatement", money(cells.noStatement)],
    ["statementCode", text(cells.statementCode)],
    ["invoiceCode", text(cells.invoiceCode)],
    ["invoice", money(cells.invoice)],
    ["memo", text(cells.memo)],
  ];
  const tone = { in: "text-success", out: "text-destructive" } as const;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <V2Text as="span" weight="semibold">
          {text(cells.caseCode)}
        </V2Text>
        <V2Text as="span" variant="body-sm">
          {text(cells.plate)}
        </V2Text>
        <V2Text
          as="span"
          variant="body-sm"
          weight="semibold"
          className={flow && tone[flow]}
        >
          {text(cells.category)}
        </V2Text>
        <V2Text as="span" variant="body-sm">
          {text(cells.party)}
        </V2Text>
        {record.groupVerdict && (
          <V2Badge size="xs" variant={verdictBadge(record.groupVerdict)}>
            {record.groupVerdict}
          </V2Badge>
        )}
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-4">
        {fields.map(([key, value]) => (
          <div key={key} className="min-w-0">
            <V2Text variant="caption" color="muted">
              {k(`page.card.${key}`)}
            </V2Text>
            <V2Text variant="body-sm" truncate className="tabular-nums">
              {value || k("page.card.none")}
            </V2Text>
          </div>
        ))}
      </div>
      <V2Text
        variant="caption"
        color="muted"
        className="border-t border-border pt-1.5"
      >
        {k("page.card.total", {
          in: money(receivable),
          out: money(payable),
          diff: money(receivable - payable),
        })}
      </V2Text>
    </div>
  );
};
GarageReconRowCard.displayName = "GarageReconRowCard";
