import * as React from "react";
import {
  V2Button,
  V2NumberInput,
  V2Stack,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface GarageCaseEntryBulkBarProps {
  onApplyTax: (rate: number) => void;
  onApplyDiscountPct: (pct: number) => void;
  showTax?: boolean;
}

/** Thanh áp dụng nhanh thuế suất và chiết khấu % cho toàn bộ dòng hạng mục. */
export function GarageCaseEntryBulkBar({
  onApplyTax,
  onApplyDiscountPct,
  showTax = true,
}: GarageCaseEntryBulkBarProps) {
  const { t } = useV2Translation();
  const [taxRate, setTaxRate] = React.useState<number | null>(null);
  const [discountPct, setDiscountPct] = React.useState<number | null>(null);

  return (
    <V2Stack
      gap="sm"
      className="flex-row flex-wrap items-center rounded border border-border bg-muted/30 px-2.5 py-1.5"
    >
      <V2Stack gap="xs" className="flex-row items-center">
        <V2Text variant="caption" className="text-muted-fg whitespace-nowrap">
          {t("v2.garageCaseEntry.bulkDiscountLabel", "Chiết khấu mọi dòng (%)")}
        </V2Text>
        <V2NumberInput
          aria-label={t(
            "v2.garageCaseEntry.bulkDiscountLabel",
            "Chiết khấu mọi dòng (%)",
          )}
          sizeVariant="xs"
          className="w-16"
          min={0}
          max={100}
          decimals={2}
          value={discountPct}
          onValueChange={setDiscountPct}
        />
        <V2Button
          size="xs"
          variant="outline"
          disabled={discountPct === null}
          onClick={() => {
            if (discountPct !== null) onApplyDiscountPct(discountPct);
          }}
        >
          {t("v2.garageCaseEntry.apply", "Áp dụng")}
        </V2Button>
      </V2Stack>
      {showTax && (
        <V2Stack gap="xs" className="flex-row items-center">
          <V2Text variant="caption" className="text-muted-fg whitespace-nowrap">
            {t("v2.garageCaseEntry.bulkTaxLabel", "Thuế suất mọi dòng (%)")}
          </V2Text>
          <V2NumberInput
            aria-label={t(
              "v2.garageCaseEntry.bulkTaxLabel",
              "Thuế suất mọi dòng (%)",
            )}
            sizeVariant="xs"
            className="w-16"
            min={0}
            max={100}
            decimals={2}
            value={taxRate}
            onValueChange={setTaxRate}
          />
          <V2Button
            size="xs"
            variant="outline"
            disabled={taxRate === null}
            onClick={() => {
              if (taxRate !== null) onApplyTax(taxRate);
            }}
          >
            {t("v2.garageCaseEntry.apply", "Áp dụng")}
          </V2Button>
        </V2Stack>
      )}
    </V2Stack>
  );
}
