import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDetail } from "../../../cases";
import { formatQuoteNumber } from "../../garage-case-quote";
import { GarageCaseEntryInvoiceControls } from "../garage-case-entry-invoice/GarageCaseEntryInvoiceControls";
import { resolveGarageCaseWantsInvoice } from "../garageCaseEntryInvoice.helper";
import {
  applyGarageCaseQuoteChange,
  createGarageCaseQuoteDraft,
  type GarageCaseQuoteDraft,
  type GarageCaseQuoteKey,
} from "../garageCaseEntryQuote.helper";
import {
  GARAGE_ENTRY_LINE_LAYOUT,
  GarageEntryLineColumn,
  getGarageEntryVisibleColumns,
} from "./GarageCaseEntryLines.columns";
import { GarageCaseEntrySummaryInsuranceRows } from "./GarageCaseEntrySummaryInsuranceRows";
import {
  GarageCaseEntrySummaryRow,
  SummaryNumInput,
} from "./GarageCaseEntrySummaryRow";
import { computeGarageCaseEntrySummary } from "./garageCaseEntrySummaryTable.helper";

export interface GarageCaseEntrySummaryTableProps {
  record: GarageCaseDetail;
  quoteDraft?: GarageCaseQuoteDraft;
  quoteErrors?: readonly GarageCaseQuoteKey[];
  preTaxAmount: number;
  linesWithTax: number;
  showTax?: boolean;
  /** Bảng hạng mục có cột giá vốn (khớp `<colgroup>`). */
  showCost?: boolean;
  onQuoteChange?: (draft: GarageCaseQuoteDraft) => void;
  scrollRef?: React.RefObject<HTMLDivElement>;
  onScroll?: React.UIEventHandler<HTMLDivElement>;
}

const getMinWidth = (cols: GarageEntryLineColumn[]) =>
  cols.reduce((sum, id) => {
    const l = GARAGE_ENTRY_LINE_LAYOUT[id];
    return sum + (l.grow ? (l.minWidth ?? 120) : (l.width ?? 100));
  }, 0);

/** Bảng điều chỉnh trước thuế & phân bổ thanh toán, dùng chung `<colgroup>` với bảng Hạng mục. */
export function GarageCaseEntrySummaryTable({
  record,
  quoteDraft,
  quoteErrors = [],
  preTaxAmount,
  linesWithTax,
  showTax = true,
  showCost = false,
  onQuoteChange,
  scrollRef,
  onScroll,
}: GarageCaseEntrySummaryTableProps) {
  const { t } = useV2Translation();
  const cols = React.useMemo(
    () => getGarageEntryVisibleColumns(showTax, showCost),
    [showTax, showCost],
  );
  const minTableWidth = React.useMemo(() => getMinWidth(cols), [cols]);
  const editable = Boolean(quoteDraft && onQuoteChange);
  const values =
    (editable ? quoteDraft : undefined) ?? createGarageCaseQuoteDraft(record);
  const wantsInvoice = editable
    ? values.wantsInvoice
    : resolveGarageCaseWantsInvoice(record);
  const change = (key: GarageCaseQuoteKey, value: number | null) =>
    onQuoteChange?.(applyGarageCaseQuoteChange(values, key, value));
  const s = computeGarageCaseEntrySummary(
    record,
    values,
    preTaxAmount,
    linesWithTax,
  );
  const C = GarageEntryLineColumn;
  const discErr =
    quoteErrors.includes("discountRate") ||
    quoteErrors.includes("discountAmount");

  return (
    <div
      data-testid="garage-case-entry-summary-table"
      className="rounded border border-border bg-surface"
    >
      <div className="border-b border-border bg-muted/40 px-3 py-2">
        <GarageCaseEntryInvoiceControls
          compact
          editable={editable}
          wantsInvoice={wantsInvoice}
          quoteValues={values}
          onQuoteChange={onQuoteChange}
          t={t}
        />
      </div>
      <div ref={scrollRef} onScroll={onScroll} className="overflow-x-auto">
        <table
          aria-label={t(
            "v2.garageCaseEntry.summaryTitle",
            "Tổng kết & cơ cấu chi phí",
          )}
          className="w-full border-collapse text-xs"
          style={{ tableLayout: "fixed", minWidth: minTableWidth }}
        >
          <colgroup>
            {cols.map((id) => {
              const l = GARAGE_ENTRY_LINE_LAYOUT[id];
              return (
                <col
                  key={id}
                  style={
                    l.grow
                      ? l.maxWidth
                        ? { maxWidth: l.maxWidth }
                        : undefined
                      : { width: l.width ?? 100 }
                  }
                />
              );
            })}
          </colgroup>
          <tbody>
            <GarageCaseEntrySummaryRow
              cols={cols}
              label={t("v2.garageCaseEntry.quote.discount", "Chiết khấu")}
              sign="-"
              accent="discount"
              formula={t(
                "v2.garageCaseEntry.summaryFormulas.discount",
                "Giảm trừ trên tổng trước thuế Hạng mục",
              )}
              cells={{
                [C.DISCOUNT_RATE]: editable ? (
                  <SummaryNumInput
                    ariaLabel={t(
                      "v2.garageCaseEntry.quote.fields.discountRate",
                      "Chiết khấu (%)",
                    )}
                    val={s.displayRate}
                    onChange={(v) => change("discountRate", v)}
                    max={100}
                    decimals={2}
                    error={discErr}
                  />
                ) : s.displayRate ? (
                  `${s.displayRate.toLocaleString("vi-VN")}%`
                ) : (
                  "—"
                ),
                [C.DISCOUNT]: editable ? (
                  <SummaryNumInput
                    ariaLabel={t(
                      "v2.garageCaseEntry.quote.fields.discountAmount",
                      "Chiết khấu (đ)",
                    )}
                    val={s.discount || null}
                    onChange={(v) => change("discountAmount", v)}
                    error={discErr}
                  />
                ) : s.discount ? (
                  formatQuoteNumber(s.discount)
                ) : (
                  "—"
                ),
                [C.AMOUNT]: s.discount
                  ? `-${formatQuoteNumber(s.discount)}`
                  : "0",
              }}
            />
            {(s.discount > 0 || values.isInsuranceVehicle) && (
              <GarageCaseEntrySummaryRow
                cols={cols}
                label={t(
                  "v2.garageCaseEntry.afterDiscountLabel",
                  "Sau chiết khấu (trước VAT)",
                )}
                sign="="
                accent="subtotal"
                formula={t("v2.garageCaseEntry.summaryFormulas.afterDiscount", {
                  defaultValue:
                    "Tổng Hạng mục ({{lines}}) − Chiết khấu ({{discount}})",
                  lines: formatQuoteNumber(preTaxAmount),
                  discount: formatQuoteNumber(s.discount),
                })}
                cells={{ [C.AMOUNT]: formatQuoteNumber(s.afterDiscount) }}
              />
            )}
            {values.isInsuranceVehicle && (
              <GarageCaseEntrySummaryInsuranceRows
                cols={cols}
                values={values}
                s={s}
                editable={editable}
                quoteErrors={quoteErrors}
                onQuoteChange={onQuoteChange}
              />
            )}
            <GarageCaseEntrySummaryRow
              cols={cols}
              label={t("v2.garageCaseEntry.grandTotal", "Tổng thanh toán")}
              sign="="
              accent="total"
              formula={t(
                "v2.garageCaseEntry.summaryFormulas.grandTotal",
                "Sau chiết khấu + Tiền thuế",
              )}
              cells={{
                [C.AMOUNT]: formatQuoteNumber(s.afterDiscount),
                [C.TAX_AMOUNT]: formatQuoteNumber(s.totalTax),
                [C.AFTER_TAX_AMOUNT]: formatQuoteNumber(s.totalWithTax),
              }}
            />
          </tbody>
        </table>
      </div>
    </div>
  );
}
