import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatFullCurrency } from "@/v2/shared/utils/formatFullCurrency";
import type { GarageCaseLine } from "../../cases";

export interface GarageCaseCompareLinesProps {
  lines: GarageCaseLine[];
}

/** Danh sách hạng mục thu gọn cho một cột trong màn hình so sánh phiếu. */
export function GarageCaseCompareLines({ lines }: GarageCaseCompareLinesProps) {
  const { t } = useV2Translation();
  const activeLines = lines.filter((line) => !line.externalDeletedAt);

  if (activeLines.length === 0) {
    return (
      <V2Text variant="caption" color="muted" className="py-2">
        {t("v2.garageCases.compare.lines.empty", "Chưa có hạng mục nào")}
      </V2Text>
    );
  }

  return (
    <V2Stack className="max-h-60 divide-y divide-border/50 overflow-y-auto rounded-lg border border-border/60 bg-muted/20">
      {activeLines.map((line) => {
        const title =
          line.productName ??
          line.description ??
          line.productCode ??
          `#${line.lineNumber}`;
        const amount = line.amountWithTax ?? line.amountBeforeTax;
        return (
          <div
            key={line.id}
            className="flex items-start justify-between gap-2 px-2.5 py-1.5 text-xs"
          >
            <div className="min-w-0 flex-1">
              <V2Text variant="body" className="truncate text-xs font-medium">
                {title}
              </V2Text>
              {line.quantity != null && (
                <V2Text variant="caption" color="muted" className="text-[11px]">
                  {t("v2.garageCases.compare.lines.qty", "SL")}: {line.quantity}
                  {line.unitName ? ` ${line.unitName}` : ""}
                </V2Text>
              )}
            </div>
            <V2Text
              variant="body"
              className="shrink-0 text-right text-xs font-semibold tabular-nums"
            >
              {amount != null ? formatFullCurrency(amount) : "—"}
            </V2Text>
          </div>
        );
      })}
    </V2Stack>
  );
}
