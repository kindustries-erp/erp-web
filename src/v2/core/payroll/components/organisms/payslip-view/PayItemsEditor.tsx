import { V2Input, V2NumberInput, V2Text } from "@/v2/shared/components/atoms";
import { DEDUCTION_KINDS, INCOME_KINDS } from "../../../domain/payroll.rules";
import type { PayItemKind } from "../../../domain/payroll.types";
import { usePayrollText } from "../../../hooks/usePayrollText";

const NOTE_MAX = 500;

export type PayItemDraft = Partial<
  Record<PayItemKind, { amount: number | null; note: string }>
>;

export interface PayItemsEditorProps {
  value: PayItemDraft;
  onChange: (value: PayItemDraft) => void;
}

/** Nhập hoa hồng, thưởng, phạt, tạm ứng của một người trong tháng. */
export function PayItemsEditor({ value, onChange }: PayItemsEditorProps) {
  const p = usePayrollText();
  return (
    <div className="space-y-2" data-testid="pay-items-editor">
      <V2Text as="p" variant="helper" color="muted">
        {p("slip.itemsHint")}
      </V2Text>
      {[...INCOME_KINDS, ...DEDUCTION_KINDS].map((kind) => {
        const label = p(`items.${kind}`);
        const item = value[kind] ?? { amount: null, note: "" };
        const patch = (next: Partial<typeof item>) =>
          onChange({ ...value, [kind]: { ...item, ...next } });
        return (
          <div
            key={kind}
            className="grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-2 sm:grid-cols-[8rem_10rem_minmax(0,1fr)]"
          >
            <V2Text as="span" variant="body-sm">
              {label}
            </V2Text>
            <V2NumberInput
              aria-label={label}
              className="text-right"
              min={0}
              value={item.amount}
              onValueChange={(amount) => patch({ amount })}
            />
            <V2Input
              className="col-span-2 sm:col-span-1"
              aria-label={p("slip.noteOf", { kind: label })}
              placeholder={p("fields.note")}
              maxLength={NOTE_MAX}
              value={item.note}
              onChange={(event) => patch({ note: event.target.value })}
            />
          </div>
        );
      })}
    </div>
  );
}
