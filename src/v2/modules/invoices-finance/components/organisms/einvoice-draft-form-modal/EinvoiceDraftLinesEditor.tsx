import { Plus, Trash2 } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { V2NumberInput } from "@/v2/shared/components/atoms/v2-number-input";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatFullCurrency } from "@/v2/shared/utils/formatFullCurrency";
import {
  EINVOICE_TAX_OPTIONS,
  NO_TAX,
  einvoiceLineAmounts,
  emptyEinvoiceLine,
  type EinvoiceDraftFormErrors,
  type EinvoiceDraftFormLine,
} from "../../../domain/einvoiceDraftForm.helper";

export interface EinvoiceDraftLinesEditorProps {
  lines: EinvoiceDraftFormLine[];
  errors: EinvoiceDraftFormErrors;
  disabled: boolean;
  onChange: (lines: EinvoiceDraftFormLine[]) => void;
}

const GRID =
  "grid grid-cols-2 gap-2 md:grid-cols-[minmax(0,1fr)_80px_96px_150px_150px_130px_36px] md:items-center";

/** Bảng dòng hàng của form nhập tay; trên điện thoại mỗi dòng là một thẻ. */
export function EinvoiceDraftLinesEditor({
  lines,
  errors,
  disabled,
  onChange,
}: EinvoiceDraftLinesEditorProps) {
  const { t } = useV2Translation();
  const tr = (key: string) => t(`v2.einvoiceDrafts.form.${key}`);
  const patch = (key: string, value: Partial<EinvoiceDraftFormLine>) =>
    onChange(lines.map((l) => (l.key === key ? { ...l, ...value } : l)));
  const taxOptions = EINVOICE_TAX_OPTIONS.map((value) => ({
    value,
    label: value === NO_TAX ? tr("noTax") : `${value}%`,
  }));

  return (
    <div className="flex flex-col gap-2" data-testid="einvoice-draft-lines">
      <div className={`${GRID} hidden md:grid`} aria-hidden="true">
        {[
          "itemName",
          "unitName",
          "quantity",
          "unitPrice",
          "taxRate",
          "amount",
        ].map((key) => (
          <V2Text key={key} variant="caption" color="muted">
            {tr(key)}
          </V2Text>
        ))}
      </div>
      {lines.map((line, index) => {
        const error = errors[`line:${line.key}`];
        const label = (key: string) => `${tr(key)} ${index + 1}`;
        return (
          <div
            key={line.key}
            className="rounded-lg border border-border p-2 md:border-0 md:p-0"
            data-testid={`einvoice-draft-line-${index}`}
          >
            <div className={GRID}>
              <V2Input
                size="sm"
                className="col-span-2 md:col-span-1"
                aria-label={label("itemName")}
                placeholder={tr("itemName")}
                value={line.itemName}
                maxLength={500}
                disabled={disabled}
                onChange={(e) => patch(line.key, { itemName: e.target.value })}
              />
              <V2Input
                size="sm"
                aria-label={label("unitName")}
                placeholder={tr("unitName")}
                value={line.unitName}
                disabled={disabled}
                onChange={(e) => patch(line.key, { unitName: e.target.value })}
              />
              <V2NumberInput
                aria-label={label("quantity")}
                value={line.quantity}
                decimals={4}
                min={0}
                showCalculator={false}
                disabled={disabled}
                onValueChange={(quantity) => patch(line.key, { quantity })}
              />
              <V2NumberInput
                aria-label={label("unitPrice")}
                value={line.unitPrice}
                decimals={4}
                min={0}
                disabled={disabled}
                onValueChange={(unitPrice) => patch(line.key, { unitPrice })}
              />
              <V2Combobox
                aria-label={label("taxRate")}
                options={taxOptions}
                value={line.taxRate}
                searchable={false}
                disabled={disabled}
                onValueChange={(taxRate) =>
                  taxRate && patch(line.key, { taxRate })
                }
              />
              <V2Text variant="body-sm" className="text-right tabular-nums">
                {formatFullCurrency(einvoiceLineAmounts(line).beforeTax)}
              </V2Text>
              <V2Button
                type="button"
                size="sm"
                variant="ghost"
                aria-label={label("removeLine")}
                title={tr("removeLine")}
                disabled={disabled || lines.length === 1}
                onClick={() => onChange(lines.filter((l) => l !== line))}
              >
                <Trash2 className="h-4 w-4" />
              </V2Button>
            </div>
            {error && (
              <V2Text variant="caption" color="destructive" role="alert">
                {t(`v2.einvoiceDrafts.errors.${error}`)}
              </V2Text>
            )}
          </div>
        );
      })}
      <V2Button
        type="button"
        size="sm"
        variant="outline"
        className="self-start"
        leftIcon={<Plus className="h-4 w-4" />}
        disabled={disabled}
        onClick={() => onChange([...lines, emptyEinvoiceLine()])}
      >
        {tr("addLine")}
      </V2Button>
    </div>
  );
}
