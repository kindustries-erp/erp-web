import { Plus, Trash2 } from "lucide-react";
import {
  V2Button,
  V2Input,
  V2NumberInput,
  V2Switch,
  V2Text,
} from "@/v2/shared/components/atoms";
import type { PayAllowance } from "../../../domain/payroll.types";
import { usePayrollText } from "../../../hooks/usePayrollText";

const NAME_MAX = 80;
const MAX_ROWS = 20;

export interface AllowanceEditorProps {
  rows: PayAllowance[];
  error?: boolean;
  onChange: (rows: PayAllowance[]) => void;
}

/** Các khoản phụ cấp cố định: có tính thuế không, trả trọn tháng hay theo ngày công. */
export function AllowanceEditor({
  rows,
  error,
  onChange,
}: AllowanceEditorProps) {
  const p = usePayrollText();
  const patch = (index: number, next: Partial<PayAllowance>) =>
    onChange(rows.map((r, i) => (i === index ? { ...r, ...next } : r)));
  return (
    <div className="space-y-3" data-testid="allowance-editor">
      {rows.length === 0 && (
        <V2Text as="p" variant="body-sm" color="muted">
          {p("profile.noAllowance")}
        </V2Text>
      )}
      {rows.map((row, index) => (
        <div
          key={index}
          className="grid grid-cols-[minmax(0,1fr)_9rem_2.25rem] items-center gap-2"
        >
          <V2Input
            aria-label={p("profile.allowanceName")}
            placeholder={p("profile.allowanceName")}
            maxLength={NAME_MAX}
            value={row.name}
            onChange={(event) => patch(index, { name: event.target.value })}
          />
          <V2NumberInput
            aria-label={`${p("fields.amount")} ${row.name}`.trim()}
            className="text-right"
            min={0}
            value={row.amount || null}
            onValueChange={(amount) => patch(index, { amount: amount ?? 0 })}
          />
          <V2Button
            size="icon-sm"
            variant="ghost"
            aria-label={p("profile.removeAllowance", { name: row.name })}
            onClick={() => onChange(rows.filter((_, i) => i !== index))}
          >
            <Trash2 className="h-4 w-4" />
          </V2Button>
          <div className="col-span-3 flex flex-wrap gap-4">
            <V2Switch
              label={p("profile.taxable")}
              checked={row.taxable}
              onCheckedChange={(taxable) => patch(index, { taxable })}
            />
            <V2Switch
              label={p("profile.byWorkDays")}
              checked={row.byWorkDays}
              onCheckedChange={(byWorkDays) => patch(index, { byWorkDays })}
            />
          </div>
        </div>
      ))}
      <V2Button
        size="sm"
        variant="outline"
        disabled={rows.length >= MAX_ROWS}
        leftIcon={<Plus className="h-4 w-4" />}
        onClick={() =>
          onChange([
            ...rows,
            { name: "", amount: 0, taxable: true, byWorkDays: false },
          ])
        }
      >
        {p("profile.addAllowance")}
      </V2Button>
      {error && (
        <V2Text as="p" variant="helper" color="destructive">
          {p("errors.allowances")}
        </V2Text>
      )}
    </div>
  );
}
