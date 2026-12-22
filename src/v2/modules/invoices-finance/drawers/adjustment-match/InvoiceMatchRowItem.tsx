import * as React from "react";
import { V2Badge, V2Button, V2Text } from "@/v2/shared/components";
import { V2TableSelectCheckbox } from "@/v2/shared/components/molecules/v2-table-select-checkbox";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { InvoiceMatchInvoiceInfo } from "./InvoiceMatchInvoiceInfo";
import type { MatchRow } from "./invoiceMatch.rule";

const K = "v2.invoices.adjustmentMatch";

interface InvoiceMatchRowItemProps {
  row: MatchRow;
  /** Giá trị hóa đơn gốc sau khi ghép; `null` = chưa có hóa đơn gốc */
  after: number | null;
  onToggle: (on: boolean) => void;
  onPick: () => void;
}

/** Một hóa đơn điều chỉnh cần ghép: bên trái là nó, bên phải là hóa đơn gốc được gợi ý hoặc tự chọn. */
export const InvoiceMatchRowItem: React.FC<InvoiceMatchRowItemProps> = ({
  row,
  after,
  onToggle,
  onPick,
}) => {
  const { t } = useV2Translation();
  const { adjusting, original, basis, reason, relatedInvoiceNo } = row;

  return (
    <li
      className="flex gap-3 rounded-lg border border-border bg-surface p-3"
      data-testid={`match-row-${adjusting.invoiceNo}`}
    >
      <V2TableSelectCheckbox
        className="mt-0.5"
        checked={row.selected}
        disabled={!original}
        aria-label={t(`${K}.selectOne`, { no: adjusting.invoiceNo })}
        onCheckedChange={(on) => onToggle(on === true)}
      />
      <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2 sm:gap-6">
        <InvoiceMatchInvoiceInfo invoice={adjusting} signed />
        <div className="flex min-w-0 flex-col gap-1.5">
          {original ? (
            <InvoiceMatchInvoiceInfo invoice={original}>
              {after !== null && (
                <V2Text
                  as="span"
                  variant="caption"
                  className={after < 0 ? "text-destructive" : "text-muted-fg"}
                >
                  {t(`${K}.after`, "Sau điều chỉnh")}:{" "}
                  {after.toLocaleString("vi-VN")} ₫
                </V2Text>
              )}
            </InvoiceMatchInvoiceInfo>
          ) : (
            <V2Text variant="body-sm" color="muted">
              {reason ? t(`${K}.reason.${reason}`) : "—"}
              {relatedInvoiceNo &&
                ` · ${t(`${K}.relatedNo`, { no: relatedInvoiceNo })}`}
            </V2Text>
          )}
          <div className="flex items-center justify-between gap-2">
            {basis ? (
              <V2Badge
                variant={basis === "SAME_AMOUNT" ? "warning" : "outline"}
              >
                {t(`${K}.basis.${basis}`)}
              </V2Badge>
            ) : (
              <span />
            )}
            <V2Button
              type="button"
              variant="ghost"
              size="xs"
              className="min-h-11 sm:min-h-0"
              aria-label={`${t(original ? `${K}.change` : `${K}.choose`)} ${adjusting.invoiceNo}`}
              onClick={onPick}
            >
              {original
                ? t(`${K}.change`, "Đổi")
                : t(`${K}.choose`, "Chọn HĐ gốc")}
            </V2Button>
          </div>
        </div>
      </div>
    </li>
  );
};
InvoiceMatchRowItem.displayName = "InvoiceMatchRowItem";
