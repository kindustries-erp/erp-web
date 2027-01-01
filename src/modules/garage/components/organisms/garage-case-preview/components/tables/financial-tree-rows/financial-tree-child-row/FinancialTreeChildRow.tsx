import React from "react";
import { useTranslation } from "react-i18next";
import { formatNumber } from "../../../../GarageCasePreview.helper";
import { cn } from "@/shared/utils";
import {
  FINANCIAL_TREE_COLUMNS,
  FINANCIAL_TREE_GRID,
} from "../FinancialTree.columns";
import type { FinancialTreeStatus } from "../FinancialTree.type";
import type { FinancialTreeChildRowProps } from "./FinancialTreeChildRow.type";
import { FinancialTreeRemoveButton } from "./FinancialTreeRemoveButton";

const STATUS_LABEL: Record<FinancialTreeStatus, string> = {
  MATCHED: "Khớp",
  NO_STATEMENT: "Thiếu sao kê",
  NO_INVOICE: "Thiếu hóa đơn",
  NOT_NETTED: "Chưa cấn",
  UNPAID: "Chưa thu",
};

const BADGE =
  "inline-block rounded border px-1.5 py-0.5 text-[10px] font-semibold";
const WARNING =
  "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800";
const STATUS_CLASS: Record<FinancialTreeStatus, string> = {
  MATCHED:
    "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800",
  NO_STATEMENT: WARNING,
  NO_INVOICE: WARNING,
  NOT_NETTED: WARNING,
  UNPAID: "bg-muted text-muted-foreground border-border",
};

/** Mã chứng từ: bấm được khi có nơi mở, không thì là chữ thường. */
function Code({ code, onOpen }: { code: string; onOpen?: () => void }) {
  if (!onOpen) return <span className="font-medium break-all">{code}</span>;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="text-left font-medium text-primary break-all hover:underline"
    >
      {code}
    </button>
  );
}

/** Một dòng đối soát: phiếu thu chi, sao kê, hóa đơn, số tiền, tình trạng. */
export function FinancialTreeChildRow({
  item,
  canRemove = false,
  disabledReason,
  onRemoveSettlement,
  onRemoveInvoice,
  onOpenStatement,
  onOpenInvoice,
  className,
}: FinancialTreeChildRowProps) {
  const { t } = useTranslation(["garage", "common"]);
  const rc = (key: string, fallback: string) =>
    t(`cases.financials.recon.${key}`, fallback);
  const { sourceId, statement, invoices = [], statuses = [] } = item;

  if (item.isNote) {
    return (
      <div
        className={cn(
          "flex items-center justify-between gap-3 px-3 py-2 text-xs border-b border-border/40 text-muted-foreground",
          className,
        )}
      >
        <span>{item.title}</span>
        <span className="font-mono tabular-nums whitespace-nowrap">
          {formatNumber(item.amount)} ₫
        </span>
      </div>
    );
  }

  const none = <span className="text-muted-foreground">—</span>;
  const missing = (
    <span className="text-muted-foreground">{rc("none", "Chưa có")}</span>
  );
  const cells: Record<
    (typeof FINANCIAL_TREE_COLUMNS)[number]["id"],
    React.ReactNode
  > = {
    voucher: (
      <div className="flex flex-col gap-0.5 min-w-0">
        <div className="flex flex-wrap items-center gap-1.5">
          {item.title ? (
            <span className="font-medium text-foreground break-words">
              {item.title}
            </span>
          ) : (
            none
          )}
          {item.payer === "BH" && (
            <span
              className={cn(
                BADGE,
                "bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300 border-purple-200 dark:border-purple-800",
              )}
            >
              {t("cases.quotePreview.fin.payerBH", "Bảo hiểm")}
            </span>
          )}
          {item.isPending && (
            <span className={cn(BADGE, WARNING)}>
              {t("cases.reconciliation.pendingBadge", "Chờ lưu")}
            </span>
          )}
        </div>
        {(item.date || item.partnerName) && (
          <span className="text-[11px] text-muted-foreground break-words">
            {[
              item.date &&
                new Date(item.date).toLocaleDateString("vi-VN", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                }),
              item.partnerName,
            ]
              .filter(Boolean)
              .join(" · ")}
          </span>
        )}
      </div>
    ),
    statement: statement ? (
      <Code
        code={statement.code}
        onOpen={onOpenStatement && (() => onOpenStatement(statement.id))}
      />
    ) : item.isUnpaid ? (
      none
    ) : item.isCash ? (
      <span className="text-muted-foreground">
        {rc("cash", "Không qua sao kê")}
      </span>
    ) : (
      missing
    ),
    invoice: invoices.length ? (
      <div className="flex flex-col gap-1">
        {invoices.map((invoice, index) => (
          <div
            key={`${invoice.invoiceId || invoice.invoiceNo}-${index}`}
            className="flex items-start gap-1"
          >
            <div className="min-w-0">
              <Code
                code={`${rc("invoiceNo", "HĐ")} ${invoice.invoiceNo}`}
                onOpen={
                  onOpenInvoice && invoice.invoiceId
                    ? () => onOpenInvoice(invoice.invoiceId!)
                    : undefined
                }
              />
              <span className="ml-1.5 tabular-nums text-muted-foreground">
                {formatNumber(invoice.amount)}
              </span>
              {!invoice.inCase && (
                <span className="block text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                  {rc("outsideCase", "Không thuộc phiếu này")}
                </span>
              )}
            </div>
            {onRemoveInvoice && invoice.sourceId && (
              <FinancialTreeRemoveButton
                name={`${rc("invoiceNo", "HĐ")} ${invoice.invoiceNo}`}
                canRemove={canRemove}
                disabledReason={disabledReason}
                onRemove={() => onRemoveInvoice(invoice.sourceId!)}
              />
            )}
          </div>
        ))}
      </div>
    ) : (
      missing
    ),
    amount: (
      <span className="font-mono tabular-nums font-semibold text-foreground whitespace-nowrap">
        {item.isUnpaid ? "—" : `${formatNumber(item.amount)} ₫`}
      </span>
    ),
    status: (
      <div className="flex flex-wrap gap-1">
        {statuses.map((status) => (
          <span key={status} className={cn(BADGE, STATUS_CLASS[status])}>
            {status === "UNPAID" && item.direction === "COST"
              ? rc("statuses.UNPAID_COST", "Chưa chi")
              : rc(`statuses.${status}`, STATUS_LABEL[status])}
          </span>
        ))}
      </div>
    ),
  };

  return (
    <div
      data-testid={`financial-row-${item.id}`}
      className={cn(
        FINANCIAL_TREE_GRID,
        "group items-start px-3 py-2 text-xs border-b border-border/40 hover:bg-muted/40 transition-colors",
        item.isPending && "bg-amber-50/30 dark:bg-amber-950/10",
        className,
      )}
    >
      {FINANCIAL_TREE_COLUMNS.map(({ id, key, label }) => (
        <React.Fragment key={id}>
          <span className="md:hidden text-muted-foreground">
            {t(key, label)}
          </span>
          <div className={cn("min-w-0", id === "amount" && "md:text-right")}>
            {cells[id]}
          </div>
        </React.Fragment>
      ))}
      <div className="col-span-2 flex justify-end md:col-span-1">
        {onRemoveSettlement && sourceId && (
          <FinancialTreeRemoveButton
            name={item.title}
            canRemove={canRemove}
            disabledReason={disabledReason}
            onRemove={() => onRemoveSettlement(sourceId)}
          />
        )}
      </div>
    </div>
  );
}
