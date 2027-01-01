import { Plus, Trash2 } from "lucide-react";
import { V2Button, V2NumberInput, V2Text } from "@/v2/shared/components/atoms";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import type { CostSplit, PayrollBranch } from "../../../domain/payroll.types";
import { usePayrollText } from "../../../hooks/usePayrollText";

const FULL = 100;
const round3 = (n: number) => Math.round(n * 1000) / 1000;

export interface CostSplitEditorProps {
  rows: CostSplit[];
  branches: PayrollBranch[];
  error?: boolean;
  onChange: (rows: CostSplit[]) => void;
}

/** Chia chi phí lương cho nhiều chi nhánh. Không có dòng nào là 100% chi nhánh trả lương. */
export function CostSplitEditor({
  rows,
  branches,
  error,
  onChange,
}: CostSplitEditorProps) {
  const p = usePayrollText();
  const patch = (index: number, next: Partial<CostSplit>) =>
    onChange(rows.map((r, i) => (i === index ? { ...r, ...next } : r)));
  const total = round3(rows.reduce((sum, r) => sum + (r.percent || 0), 0));
  return (
    <div className="space-y-2" data-testid="cost-split-editor">
      {rows.length === 0 && (
        <V2Text as="p" variant="body-sm" color="muted">
          {p("profile.ownCost")}
        </V2Text>
      )}
      {rows.map((row, index) => (
        <div
          key={index}
          className="grid grid-cols-[minmax(0,1fr)_6rem_2.25rem] items-center gap-2"
        >
          <V2Combobox
            aria-label={p("branch")}
            searchable={false}
            options={branches.map((b) => ({
              value: b.id,
              label: `${b.code} · ${b.name}`,
            }))}
            value={row.branchId || null}
            fallbackLabel={row.branchId ? p("profile.otherBranch") : undefined}
            onValueChange={(id) => patch(index, { branchId: id ?? "" })}
          />
          <V2NumberInput
            aria-label={p("profile.percent")}
            className="text-right"
            min={0}
            max={FULL}
            decimals={3}
            showCalculator={false}
            value={row.percent || null}
            onValueChange={(v) => patch(index, { percent: v ?? 0 })}
          />
          <V2Button
            size="icon-sm"
            variant="ghost"
            aria-label={p("profile.removeSplit")}
            onClick={() => onChange(rows.filter((_, i) => i !== index))}
          >
            <Trash2 className="h-4 w-4" />
          </V2Button>
        </div>
      ))}
      <div className="flex items-center justify-between gap-2">
        <V2Button
          size="sm"
          variant="outline"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() =>
            onChange([
              ...rows,
              { branchId: "", percent: round3(Math.max(FULL - total, 0)) },
            ])
          }
        >
          {p("profile.addSplit")}
        </V2Button>
        {rows.length > 0 && (
          <V2Text as="span" variant="body-sm" className="tabular-nums">
            {p("profile.total", { total })}
          </V2Text>
        )}
      </div>
      {error && (
        <V2Text as="p" variant="helper" color="destructive">
          {p("errors.costSplits")}
        </V2Text>
      )}
    </div>
  );
}
