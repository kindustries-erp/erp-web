import { Plus, Trash2 } from "lucide-react";
import { V2Button, V2NumberInput, V2Text } from "@/v2/shared/components/atoms";
import type { StatutoryRules } from "../../../domain/payroll.types";
import { usePayrollText } from "../../../hooks/usePayrollText";

type Bracket = StatutoryRules["brackets"][number];
const MAX_ROWS = 10;

export interface BracketEditorProps {
  rows: Bracket[];
  error?: boolean;
  onChange: (rows: Bracket[]) => void;
}

/** Biểu thuế lũy tiến; bậc cuối không có mức trên. */
export function BracketEditor({ rows, error, onChange }: BracketEditorProps) {
  const p = usePayrollText();
  const patch = (index: number, next: Partial<Bracket>) =>
    onChange(rows.map((r, i) => (i === index ? { ...r, ...next } : r)));
  const last = rows.length - 1;
  return (
    <div className="space-y-2" data-testid="bracket-editor">
      {rows.map((row, index) => {
        const name = p("settings.bracket", { index: index + 1 });
        return (
          <div
            key={index}
            className="grid grid-cols-[4rem_minmax(0,1fr)_5.5rem_2.25rem] items-center gap-2"
          >
            <V2Text as="span" variant="body-sm">
              {name}
            </V2Text>
            <V2NumberInput
              aria-label={`${name}: ${p("settings.upTo")}`}
              className="text-right"
              min={1}
              disabled={index === last}
              placeholder={p(
                index === last ? "settings.noLimit" : "settings.upTo",
              )}
              value={row.upTo}
              onValueChange={(upTo) => patch(index, { upTo })}
            />
            <V2NumberInput
              aria-label={`${name}: ${p("settings.rate")}`}
              className="text-right"
              min={0}
              max={100}
              decimals={3}
              showCalculator={false}
              value={row.rate}
              onValueChange={(rate) => patch(index, { rate: rate ?? 0 })}
            />
            <V2Button
              size="icon-sm"
              variant="ghost"
              disabled={index === last}
              aria-label={p("settings.removeBracket", { index: index + 1 })}
              onClick={() => onChange(rows.filter((_, i) => i !== index))}
            >
              <Trash2 className="h-4 w-4" />
            </V2Button>
          </div>
        );
      })}
      <V2Button
        size="sm"
        variant="outline"
        disabled={rows.length >= MAX_ROWS}
        leftIcon={<Plus className="h-4 w-4" />}
        onClick={() =>
          onChange([...rows.slice(0, -1), { upTo: null, rate: 0 }, rows[last]])
        }
      >
        {p("settings.addBracket")}
      </V2Button>
      {error && (
        <V2Text as="p" variant="helper" color="destructive">
          {p("errors.brackets")}
        </V2Text>
      )}
    </div>
  );
}
